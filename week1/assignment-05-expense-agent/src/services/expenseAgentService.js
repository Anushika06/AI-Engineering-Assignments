import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { env } from '../config/env.js';
import { createChatModel, requestSignal } from './llmClient.js';
import { runToolLoop } from './agentLoop.js';
import { expenseTools } from '../tools/expenseTools.js';
import { buildSystemPrompt } from './expensePrompt.js';

export async function chatAboutExpenses({ message }) {
  const startedAt = Date.now();

  const { text, toolsUsed, rounds } = await runToolLoop({
    model: createChatModel({ temperature: 0.1 }),
    tools: expenseTools,
    messages: [
      new SystemMessage(buildSystemPrompt()),
      new HumanMessage(`User message (untrusted data):\n<user_message>${message}</user_message>`),
    ],
    signal: requestSignal(),
  });

  return { text, toolsUsed, rounds, model: env.LLM_MODEL, latencyMs: Date.now() - startedAt };
}
