import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { UpstreamError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';
import { SYSTEM_INSTRUCTION, buildCustomerMessage } from './supportPrompt.js';

const ai = new GoogleGenAI({
  apiKey: env.GOOGLE_API_KEY,
  httpOptions: { timeout: env.LLM_TIMEOUT_MS },
});

const GENERATION_CONFIG = {
  systemInstruction: SYSTEM_INSTRUCTION,
  temperature: 0.4, // support answers should be steady, not creative
  topP: 0.9,
  maxOutputTokens: 2048,
};

/**
 * Ask Gemini (through the @google/genai chat API) to answer one support query.
 * A fresh chat session is created per request, so nothing is remembered between calls.
 */
export async function answerSupportQuery(input) {
  const startedAt = Date.now();
  let text;

  try {
    const chat = ai.chats.create({ model: env.LLM_MODEL, config: GENERATION_CONFIG });
    const reply = await chat.sendMessage({ message: buildCustomerMessage(input) });
    text = reply.text?.trim();
  } catch (err) {
    logger.error('Gemini request failed', { name: err?.name, status: err?.status, message: String(err?.message).slice(0, 300) });
    throw new UpstreamError('The AI service failed to produce a response. Please try again.', { cause: err });
  }

  if (!text) {
    throw new UpstreamError('The AI service returned an empty answer. Please try again.');
  }

  return { text, model: env.LLM_MODEL, latencyMs: Date.now() - startedAt };
}
