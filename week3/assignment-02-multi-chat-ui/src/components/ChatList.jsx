import React from "react";

export default function ChatList({ chats, activeId, onSelect, onNew, onDelete }) {
  return (
    <aside>
      <div className="brand">
        Coding <span>Tutor</span>
      </div>
      <button className="new-chat" onClick={onNew}>
        + New chat
      </button>
      <ul>
        {chats.map((chat) => (
          <li key={chat.id} className={chat.id === activeId ? "active" : ""}>
            <button className="chat-title" onClick={() => onSelect(chat.id)} title={chat.title}>
              {chat.title}
            </button>
            {chat.pending && <small title="Waiting for reply">…</small>}
            <button
              className="delete"
              aria-label={`Delete ${chat.title}`}
              disabled={chat.pending}
              onClick={() => onDelete(chat.id)}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
