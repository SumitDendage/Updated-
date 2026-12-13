// Browser side of the AI features. Requests go to /api/ai, served by the
// Netlify Function in production and by server.ts in development; the
// server holds the API keys.
export async function callAI<T>(task: 'analyze' | 'prompt' | 'chat', payload: Record<string, unknown>): Promise<T> {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task, ...payload }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `AI request failed (${res.status})`);
  return data as T;
}
