import { llm } from "../services/llm.service.js";
import { historyStore } from "../services/history.service.js";
import { TUTOR_SYSTEM_PROMPT } from "../prompts/tutor.js";
import { HttpError } from "../utils/errors.js";
import { validateChat, validateId } from "../utils/validate.js";

const history = historyStore();

function trace(conversationId, messages) {
  if (process.env.TRACE !== "true") return;
  console.log(`--- model input for "${conversationId}" (${messages.length} messages)`);
  for (const { role, content } of messages.slice(1)) {
    console.log(`  ${role}: ${content.replace(/\s+/g, " ").slice(0, 70)}`);
  }
}

export async function chat(req, res) {
  const { conversationId, prompt } = validateChat(req.body);

  const messages = [
    { role: "system", content: TUTOR_SYSTEM_PROMPT },
    ...history.getHistory(conversationId),
    { role: "user", content: prompt },
  ];
  trace(conversationId, messages);

  let response;
  try {
    response = (await llm.invoke(messages)).text?.trim();
  } catch (err) {
    console.error("LLM error:", err.name);
  }
  if (!response) {
    throw new HttpError(502, "The AI service did not return a response");
  }

  history.saveTurn(conversationId, prompt, response);
  res.json({ conversationId, response });
}

export function clear(req, res) {
  history.clearConversation(validateId(req.params.id));
  res.status(204).end();
}
