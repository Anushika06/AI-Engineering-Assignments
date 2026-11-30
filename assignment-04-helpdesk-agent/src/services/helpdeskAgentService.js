import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { env } from '../config/env.js';
import { createChatModel, requestSignal } from './llmClient.js';
import { runToolLoop } from './agentLoop.js';
import { lookupCampusPolicyTool } from '../tools/campusPolicyTool.js';
import { SYSTEM_PROMPT, buildUserMessage } from './helpdeskPrompt.js';

export async function answerHelpdeskQuery(input) {
  const startedAt = Date.now();

  const { text, toolsUsed, rounds } = await runToolLoop({
    model: createChatModel({ temperature: 0.2 }),
    tools: [lookupCampusPolicyTool],
    messages: [new SystemMessage(SYSTEM_PROMPT), new HumanMessage(buildUserMessage(input))],
    signal: requestSignal(),
  });

  return { text, toolsUsed, rounds, model: env.LLM_MODEL, latencyMs: Date.now() - startedAt };
}
