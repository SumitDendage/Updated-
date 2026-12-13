// Server-side AI calls for AuraJournal. Used by the Netlify Function
// (netlify/functions/ai.mjs) in production and by server.ts in development,
// so API keys stay on the server and never reach the browser bundle.
//
// Environment:
//   GEMINI_API_KEY  - entry analysis and daily reflection prompts
//   OPENAI_API_KEY  - the Aura chat assistant and Idea Lab
//   GEMINI_MODEL    - optional, defaults to gemini-3-flash-preview
//   OPENAI_MODEL    - optional, defaults to gpt-4o-mini
//   GOOGLE_GEMINI_BASE_URL, OPENAI_BASE_URL - optional API base URLs; Netlify's
//                     AI Gateway sets these together with its own keys

const MAX_TEXT = 20000;
const MAX_HISTORY = 20;

const json = (status, body) => ({ status, body });
const clip = (value, max = MAX_TEXT) => String(value ?? "").slice(0, max);

async function gemini(env, prompt, { asJson = false } = {}) {
  if (!env.GEMINI_API_KEY) throw Object.assign(new Error("AI analysis is not configured on this deployment."), { status: 503 });
  const model = env.GEMINI_MODEL || "gemini-3-flash-preview";
  const base = (env.GOOGLE_GEMINI_BASE_URL || "https://generativelanguage.googleapis.com").replace(/\/$/, "");
  const res = await fetch(`${base}/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      ...(asJson ? { generationConfig: { responseMimeType: "application/json" } } : {}),
    }),
  });
  if (!res.ok) throw Object.assign(new Error(`Gemini request failed (${res.status}).`), { status: 502 });
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
}

async function openai(env, messages) {
  if (!env.OPENAI_API_KEY) throw Object.assign(new Error("The Aura assistant is not configured on this deployment."), { status: 503 });
  const base = (env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: env.OPENAI_MODEL || "gpt-4o-mini", messages }),
  });
  if (!res.ok) throw Object.assign(new Error(`OpenAI request failed (${res.status}).`), { status: 502 });
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || "I couldn't generate a response.";
}

export async function handleAI(body, env) {
  try {
    const task = body?.task;
    if (task === "analyze") {
      const content = clip(body.content);
      if (!content.trim()) return json(400, { error: "Nothing to analyse." });
      const text = await gemini(env, `Analyze this diary entry and return a JSON object with exactly these keys:
- primaryEmotion: a single word describing the main emotion.
- sentimentScore: a number between 0 and 1 representing how positive it is.
- improvementTip: a short piece of advice or reflective question.
- tags: an array of 3-5 strings.

Entry: """${content}"""`, { asJson: true });
      return json(200, { analysis: JSON.parse(text) });
    }
    if (task === "prompt") {
      const recent = (Array.isArray(body.lastEntries) ? body.lastEntries : []).slice(0, 5).map((e) => clip(e, 2000));
      const text = await gemini(env, `You are a proactive journaling assistant for AuraJournal.
Based on these recent thoughts: ${recent.join(" | ") || "None yet"},
ask ONE short, thoughtful question to start the user's day or help them reflect.`);
      return json(200, { prompt: text.trim() });
    }
    if (task === "chat") {
      const history = (Array.isArray(body.history) ? body.history : [])
        .filter((m) => m && (m.role === "user" || m.role === "assistant"))
        .slice(-MAX_HISTORY)
        .map((m) => ({ role: m.role, content: clip(m.content) }));
      const reply = await openai(env, [
        { role: "system", content: "You are Aura, an empathetic and wise AI journal assistant. You help users reflect on their day, find patterns in their thoughts, and provide gentle guidance for personal growth." },
        ...history,
        { role: "user", content: clip(body.message) },
      ]);
      return json(200, { reply });
    }
    return json(400, { error: "Unknown task." });
  } catch (error) {
    return json(error.status || 500, { error: error.message || "AI request failed." });
  }
}
