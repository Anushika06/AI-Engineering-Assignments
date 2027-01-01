import { llm } from "../services/llm.service.js";
import { STUDY_ASSISTANT_SYSTEM_PROMPT } from "../prompts/ChatSystemPrompt.js";

export async function chat(req, res) {
  const { prompt } = req.body ?? {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "A valid prompt is required" });
  }

  let response;
  try {
    const result = await llm.invoke([
      { role: "system", content: STUDY_ASSISTANT_SYSTEM_PROMPT },
      { role: "user", content: prompt.trim() },
    ]);
    response = result.text?.trim();
  } catch (err) {
    console.error("LLM error:", err.name);
  }

  if (!response) {
    return res.status(502).json({ error: "Failed to generate AI response" });
  }
  res.json({ response });
}
