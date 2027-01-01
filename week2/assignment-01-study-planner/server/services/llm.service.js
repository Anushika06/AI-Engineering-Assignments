import "dotenv/config";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY in .env");
}

export const llm = new ChatGoogleGenerativeAI({
  model: process.env.LLM_MODEL || "gemini-3.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.7,
  maxRetries: 2,
  maxOutputTokens: 5000,
});
