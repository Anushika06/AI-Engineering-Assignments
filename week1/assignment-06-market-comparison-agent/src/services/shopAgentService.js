import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { env } from '../config/env.js';
import { createChatModel, requestSignal } from './llmClient.js';
import { runToolLoop } from './agentLoop.js';
import { queryInventoryTool, getStoreOffersTool } from '../tools/storeTools.js';
import { createMarketSearchTool } from '../tools/marketSearchTool.js';
import { buildSystemPrompt, buildUserMessage } from './shopPrompt.js';

export async function compareWithMarket(input) {
  const startedAt = Date.now();

  const { text, toolsUsed, rounds } = await runToolLoop({
    model: createChatModel({ temperature: 0.2 }),
    tools: [queryInventoryTool, getStoreOffersTool, createMarketSearchTool()],
    messages: [new SystemMessage(buildSystemPrompt()), new HumanMessage(buildUserMessage(input))],
    signal: requestSignal(),
  });

  return { text, toolsUsed, rounds, model: env.LLM_MODEL, latencyMs: Date.now() - startedAt };
}
