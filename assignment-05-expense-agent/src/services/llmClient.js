import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { env } from '../config/env.js';

/**
 * Build a Gemini chat model for LangChain. A fresh instance per request keeps
 * the services stateless (no conversation memory is stored anywhere).
 */
export function createChatModel({ temperature = 0.3, maxOutputTokens = 4096 } = {}) {
  return new ChatGoogleGenerativeAI({
    model: env.LLM_MODEL,
    apiKey: env.GOOGLE_API_KEY,
    temperature,
    maxOutputTokens,
    maxRetries: 1,
  });
}

/** Abort signal shared by every model call in one request. */
export function requestSignal() {
  return AbortSignal.timeout(env.LLM_TIMEOUT_MS);
}
