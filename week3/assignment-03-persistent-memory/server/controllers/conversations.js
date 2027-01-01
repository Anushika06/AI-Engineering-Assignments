import Conversation from "../models/Conversation.js";
import { getHistory } from "../services/memory.service.js";
import { HttpError } from "../utils/errors.js";
import { validateId } from "../utils/validate.js";

export async function listConversations(req, res) {
  const conversations = await Conversation.find().sort({ updatedAt: -1 }).lean();
  res.json(conversations.map(({ _id, title, updatedAt }) => ({ id: _id, title, updatedAt })));
}

export async function listMessages(req, res) {
  const conversationId = validateId(req.params.id);
  if (!(await Conversation.exists({ _id: conversationId }))) {
    throw new HttpError(404, "Conversation not found");
  }
  res.json({ conversationId, messages: await getHistory(conversationId) });
}
