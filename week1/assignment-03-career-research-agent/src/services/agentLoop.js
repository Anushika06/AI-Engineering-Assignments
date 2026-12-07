import { HumanMessage, ToolMessage } from '@langchain/core/messages';
import { UpstreamError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';
import { extractText } from '../utils/text.js';

/** Maximum number of model rounds in which tools may be requested. */
export const MAX_TOOL_ROUNDS = 6;

/** Tool output is cut to this many characters before it goes back to the model. */
const MAX_TOOL_OUTPUT_CHARS = 8000;

const WRAP_UP_PROMPT =
  'The tool-call budget is used up. Using only the information gathered so far, write the final answer ' +
  'for the user now. Do not request any more tools. If something could not be verified, say so plainly.';

function toToolContent(output) {
  const text = typeof output === 'string' ? output : JSON.stringify(output);
  return text.length > MAX_TOOL_OUTPUT_CHARS ? `${text.slice(0, MAX_TOOL_OUTPUT_CHARS)}\n...[truncated]` : text;
}

/** Call the model; any provider/network failure becomes an UpstreamError (HTTP 502). */
async function callModel(runnable, messages, signal) {
  try {
    return await runnable.invoke(messages, { signal });
  } catch (err) {
    logger.error('Model call failed', { name: err?.name, message: String(err?.message ?? err).slice(0, 300) });
    throw new UpstreamError('The AI service failed to produce a response. Please try again.', { cause: err });
  }
}

/** Run one tool call requested by the model and wrap the outcome in a ToolMessage. */
async function executeToolCall(call, registry, toolsUsed) {
  const startedAt = Date.now();
  const tool = registry.get(call.name);
  let content;
  let ok = true;

  if (!tool) {
    ok = false;
    content = `Error: unknown tool "${call.name}". Available tools: ${[...registry.keys()].join(', ')}.`;
  } else {
    try {
      content = toToolContent(await tool.invoke(call.args ?? {}));
      toolsUsed.add(call.name);
    } catch (err) {
      ok = false;
      content = `Error: tool "${call.name}" failed: ${String(err?.message ?? err).slice(0, 300)}`;
    }
  }

  logger.tool({ name: call.name, args: call.args, result: content, ok, durationMs: Date.now() - startedAt });

  return new ToolMessage({
    content,
    tool_call_id: call.id ?? call.name,
    name: call.name,
    status: ok ? 'success' : 'error',
  });
}

function requireText(message) {
  const text = extractText(message.content);
  if (!text) {
    throw new UpstreamError('The AI service returned an empty answer. Please try again.');
  }
  return text;
}

/**
 * Manual tool-calling loop.
 *   1. invoke the tool-bound model
 *   2. if it asked for tools, execute each one and push a ToolMessage per call
 *   3. repeat until a reply has no tool calls (at most `maxRounds` rounds)
 * If the budget runs out while the model still wants tools, one last call with
 * tool use disabled forces a written answer from what was gathered.
 *
 * Returns only the final text plus the NAMES of the tools that ran; raw tool
 * calls and ToolMessages never leave this function.
 */
export async function runToolLoop({ model, tools, messages, maxRounds = MAX_TOOL_ROUNDS, signal }) {
  const registry = new Map(tools.map((tool) => [tool.name, tool]));
  const withTools = model.bindTools(tools);
  const history = [...messages];
  const toolsUsed = new Set();

  for (let round = 1; round <= maxRounds; round += 1) {
    const reply = await callModel(withTools, history, signal);
    history.push(reply);

    const calls = reply.tool_calls ?? [];
    if (calls.length === 0) {
      return { text: requireText(reply), toolsUsed: [...toolsUsed], rounds: round };
    }

    logger.info(`Agent round ${round}/${maxRounds}: model requested ${calls.length} tool call(s)`, {
      tools: calls.map((call) => call.name),
    });
    for (const call of calls) {
      history.push(await executeToolCall(call, registry, toolsUsed));
    }
  }

  logger.warn(`Agent hit the ${maxRounds}-round tool limit; asking for a final answer without tools`);
  history.push(new HumanMessage(WRAP_UP_PROMPT));
  const finalReply = await callModel(model.bindTools(tools, { tool_choice: 'none' }), history, signal);
  return { text: requireText(finalReply), toolsUsed: [...toolsUsed], rounds: maxRounds };
}
