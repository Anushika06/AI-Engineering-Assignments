import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

export function getHistory(conversationId) {
  return Message.find({ conversationId })
    .sort({ createdAt: 1, _id: 1 })
    .select({ _id: 0, role: 1, content: 1 })
    .lean();
}

// Two separate writes, not a transaction: a failure between them can leave a conversation without messages.
export async function saveTurn(conversationId, userMessage, assistantMessage) {
  await Conversation.updateOne(
    { _id: conversationId },
    { $setOnInsert: { title: userMessage.slice(0, 100) } },
    { upsert: true }
  );
  await Message.insertMany([
    { conversationId, role: "user", content: userMessage },
    { conversationId, role: "assistant", content: assistantMessage },
  ]);
}

export async function clearConversation(conversationId) {
  await Message.deleteMany({ conversationId });
  await Conversation.deleteOne({ _id: conversationId });
}
