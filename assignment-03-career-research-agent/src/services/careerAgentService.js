import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { env } from '../config/env.js';
import { createChatModel, requestSignal } from './llmClient.js';
import { runToolLoop } from './agentLoop.js';
import { createWebSearchTool } from '../tools/webSearchTool.js';
import { buildSystemPrompt, buildUserMessage } from './careerPrompt.js';

export async function researchCareer(input) {
  const startedAt = Date.now();

  const { text, toolsUsed, rounds } = await runToolLoop({
    model: createChatModel({ temperature: 0.3 }),
    tools: [createWebSearchTool()],
    messages: [new SystemMessage(buildSystemPrompt(input.focus)), new HumanMessage(buildUserMessage(input))],
    signal: requestSignal(),
  });

  return { text, toolsUsed, rounds, model: env.LLM_MODEL, latencyMs: Date.now() - startedAt };
}
