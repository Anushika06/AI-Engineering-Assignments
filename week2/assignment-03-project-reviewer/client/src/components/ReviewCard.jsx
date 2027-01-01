import React, { useState } from "react";

export default function ReviewCard({ review, onApprove }) {
  const [text, setText] = useState(review.draftFeedback),
    [busy, setBusy] = useState(false);

  if (review.status === "approved") {
    return (
      <article className="panel">
        <span className="tag">approved</span>
        <h2>Released feedback</h2>
        <p className="output">{review.finalFeedback}</p>
        <small>Approved on {new Date(review.approvedAt).toLocaleString()}</small>
        <details>
          <summary>Original AI draft</summary>
          <p className="output">{review.draftFeedback}</p>
        </details>
      </article>
    );
  }

  async function approve() {
    setBusy(true);
    await onApprove(review._id, text);
    setBusy(false);
  }

  return (
    <article className="panel">
      <span className="tag">draft, not released</span>
      <label>
        Edit before approving
        <textarea className="draft" maxLength={20000} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <button onClick={approve} disabled={busy || !text.trim()}>
        {busy ? "Approving…" : "Approve and release"}
      </button>
    </article>
  );
}
