const conversations = new Map();

export function getHistory(conversationId) {
  return [...(conversations.get(conversationId) ?? [])];
}

export function saveTurn(conversationId, userMessage, assistantMessage) {
  const messages = conversations.get(conversationId) ?? [];
  messages.push({ role: "user", content: userMessage }, { role: "assistant", content: assistantMessage });
  conversations.set(conversationId, messages);
}

export function clearConversation(conversationId) {
  conversations.delete(conversationId);
}
