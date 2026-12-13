import { handleAI } from "../../api/ai.mjs";

export default async (req) => {
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405 });
  const body = await req.json().catch(() => ({}));
  const { status, body: payload } = await handleAI(body, process.env);
  return Response.json(payload, { status });
};
