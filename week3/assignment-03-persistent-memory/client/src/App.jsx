import React, { useEffect, useState } from "react";
import ChatList from "./components/ChatList.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import { sendMessage, clearConversation, listConversations, getMessages } from "./services/api.js";
import { createChat, savedChat, updateChat } from "./chatState.js";

export default function App() {
  const [chats, setChats] = useState(() => [createChat()]);
  const [activeId, setActiveId] = useState(() => chats[0].id);
  const active = chats.find((chat) => chat.id === activeId) ?? chats[0];

  const update = (id, change) => setChats((current) => updateChat(current, id, change));

  useEffect(() => {
    listConversations()
      .then((saved) => {
        if (!saved.length) return;
        setChats(saved.map(savedChat));
        setActiveId(saved[0].id);
      })
      .catch((err) => setChats((current) => current.map((c) => ({ ...c, error: err.message }))));
  }, []);

  const needsHistory = active.messages === null;

  useEffect(() => {
    if (!needsHistory) return;
    const { id } = active;
    update(id, () => ({ error: "" }));
    getMessages(id)
      .then(({ messages }) => update(id, () => ({ messages })))
      .catch((err) => update(id, () => ({ error: err.message })));
  }, [active.id]);

  function newChat() {
    const chat = createChat();
    setChats((current) => [...current, chat]);
    setActiveId(chat.id);
  }

  async function send() {
    const { id, draft, pending } = active;
    const prompt = draft.trim();
    if (!prompt || pending || needsHistory) return;

    const message = { role: "user", content: prompt };
    update(id, (chat) => ({
      title: chat.messages.length ? chat.title : prompt.slice(0, 40),
      messages: [...chat.messages, message],
      draft: "",
      pending: true,
      error: "",
    }));

    try {
      const { response } = await sendMessage(id, prompt);
      update(id, (chat) => ({
        messages: [...chat.messages, { role: "assistant", content: response }],
        pending: false,
      }));
    } catch (err) {
      update(id, (chat) => ({
        messages: chat.messages.map((m) => (m === message ? { ...m, failed: true } : m)),
        pending: false,
        error: err.message,
      }));
    }
  }

  async function deleteChat(id) {
    if (!confirm("Delete this chat here and clear its history on the server?")) return;
    try {
      await clearConversation(id);
    } catch (err) {
      update(id, () => ({ error: err.message }));
      return;
    }
    const remaining = chats.filter((chat) => chat.id !== id);
    const next = remaining.length ? remaining : [createChat()];
    setChats((current) => {
      const kept = current.filter((chat) => chat.id !== id);
      return kept.length ? kept : next;
    });
    if (id === activeId) setActiveId(next[0].id);
  }

  return (
    <div className="layout">
      <ChatList
        chats={chats}
        activeId={active.id}
        onSelect={setActiveId}
        onNew={newChat}
        onDelete={deleteChat}
      />
      <ChatWindow chat={active} onDraft={(draft) => update(active.id, () => ({ draft }))} onSend={send} />
    </div>
  );
}
