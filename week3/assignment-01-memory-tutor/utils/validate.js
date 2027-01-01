import { HttpError } from "./errors.js";

const ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;
const MAX_PROMPT_LENGTH = 4000;

export function validateId(id) {
  if (typeof id !== "string" || !ID_PATTERN.test(id)) {
    throw new HttpError(400, "conversationId must be 1-100 letters, digits, hyphens or underscores");
  }
  return id;
}

export function validateChat(body) {
  const conversationId = validateId(body?.conversationId);
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt || prompt.length > MAX_PROMPT_LENGTH) {
    throw new HttpError(400, `prompt is required and cannot exceed ${MAX_PROMPT_LENGTH} characters`);
  }
  return { conversationId, prompt };
}
