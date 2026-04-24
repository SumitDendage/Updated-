import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeEntry(content: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this diary entry and return a JSON object with exactly these keys:
        - primaryEmotion: a single word describing the main emotion.
        - sentimentScore: a number between 0 and 1 representing how positive it is.
        - improvementTip: a short piece of advice or reflective question.
        - tags: an array of 3-5 strings.

        Entry: "${content}"`,
      config: {
        responseMimeType: "application/json",
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return null;
  }
}

export async function getProactivePrompt(lastEntries?: string[]) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a proactive journaling assistant for AuraJournal. 
      Based on these recent thoughts: ${lastEntries?.join(' | ') || 'None yet'}, 
      ask ONE short, thoughtful question to start the user's day or help them reflect.`,
    });
    return response.text;
  } catch (error) {
    return "How are you truly feeling today?";
  }
}
