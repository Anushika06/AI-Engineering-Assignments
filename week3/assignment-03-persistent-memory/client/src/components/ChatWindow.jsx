import React, { useEffect, useRef } from "react";

export default function ChatWindow({ chat, onDraft, onSend }) {
  const list = useRef(null);

  useEffect(() => {
    list.current.scrollTop = list.current.scrollHeight;
  }, [chat.id, chat.messages, chat.pending, chat.error]);

  function submit(e) {
    e.preventDefault();
    onSend();
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  }

  return (
    <main>
      <header>
        <h1>{chat.title}</h1>
        <small>Conversation ID: {chat.id}</small>
      </header>
      <div className="messages" ref={list}>
        {!chat.messages && !chat.error && <p className="hint">Loading history…</p>}
        {chat.messages?.length === 0 && <p className="hint">Ask a coding question to start.</p>}
        {chat.messages?.map((m, i) => (
          <div key={i} className={`bubble ${m.role}${m.failed ? " failed" : ""}`}>
            <strong>{m.role === "user" ? "You" : "Tutor"}</strong>
            <p>{m.content}</p>
            {m.failed && <small>Not delivered</small>}
          </div>
        ))}
        {chat.pending && <p className="hint">Tutor is typing…</p>}
      </div>
      {chat.error && (
        <p role="alert" className="error">
          {chat.error}
        </p>
      )}
      <form onSubmit={submit}>
        <textarea
          aria-label="Your question"
          placeholder="Type a question"
          maxLength={4000}
          value={chat.draft}
          onChange={(e) => onDraft(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button disabled={chat.pending || !chat.messages || !chat.draft.trim()}>Send</button>
      </form>
    </main>
  );
}
