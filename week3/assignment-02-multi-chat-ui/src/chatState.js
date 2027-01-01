export function createChat() {
  return { id: crypto.randomUUID(), title: "New chat", messages: [], draft: "", pending: false, error: "" };
}

// Every update names its chat, so a late reply can only land where it started.
export function updateChat(chats, id, change) {
  return chats.map((chat) => (chat.id === id ? { ...chat, ...change(chat) } : chat));
}
