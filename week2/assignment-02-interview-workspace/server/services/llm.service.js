import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HttpError } from "../utils/errors.js";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY in .env");
}

export const llm = new ChatGoogleGenerativeAI({
  model: process.env.LLM_MODEL || "gemini-3.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.4,
  maxRetries: 2,
  maxOutputTokens: 4000,
});

export async function askModel(system, user) {
  let text;
  try {
    const result = await llm.invoke([
      { role: "system", content: system },
      { role: "user", content: user },
    ]);
    text = result.text?.trim();
  } catch (err) {
    console.error("LLM error:", err.name);
  }
  if (!text) {
    throw new HttpError(502, "The AI service did not return a response");
  }
  return text;
}
