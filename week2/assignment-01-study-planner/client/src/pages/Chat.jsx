import React, { useState } from "react";
import { api } from "../services/api.js";

export default function Chat() {
  const [prompt, setPrompt] = useState(""),
    [response, setResponse] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");

  async function send(e) {
    e.preventDefault();
    if (!prompt.trim() || busy) return;
    setBusy(true);
    setError("");
    setResponse("");
    try {
      const data = await api("/ai/chat", "POST", { prompt: prompt.trim() });
      setResponse(data.response);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>AI study assistant</h1>
      <p>Each question is answered on its own. Earlier messages are not remembered.</p>
      <section className="panel">
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {response && (
          <div className="bubble">
            <strong>Assistant</strong>
            <p>{response}</p>
          </div>
        )}
        <form onSubmit={send}>
          <label>
            Your question
            <textarea required value={prompt} onChange={(e) => setPrompt(e.target.value)} />
          </label>
          <button disabled={busy || !prompt.trim()}>{busy ? "Sending…" : "Send"}</button>
        </form>
      </section>
    </>
  );
}
