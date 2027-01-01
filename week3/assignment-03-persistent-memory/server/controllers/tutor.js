import { llm } from "../services/llm.service.js";
import { getHistory, saveTurn, clearConversation } from "../services/memory.service.js";
import { TUTOR_SYSTEM_PROMPT } from "../prompts/tutor.js";
import { HttpError } from "../utils/errors.js";
import { validateChat, validateId } from "../utils/validate.js";

export async function chat(req, res) {
  const { conversationId, prompt } = validateChat(req.body);

  const messages = [
    { role: "system", content: TUTOR_SYSTEM_PROMPT },
    ...(await getHistory(conversationId)),
    { role: "user", content: prompt },
  ];

  let response;
  try {
    response = (await llm.invoke(messages)).text?.trim();
  } catch (err) {
    console.error("LLM error:", err.name);
  }
  if (!response) {
    throw new HttpError(502, "The AI service did not return a response");
  }

  await saveTurn(conversationId, prompt, response);
  res.json({ conversationId, response });
}

export async function clear(req, res) {
  await clearConversation(validateId(req.params.id));
  res.status(204).end();
}
