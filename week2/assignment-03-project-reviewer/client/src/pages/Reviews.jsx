import React, { useRef, useState } from "react";
import { api } from "../services/api.js";
import ReviewCard from "../components/ReviewCard.jsx";

export default function Reviews({ submissions, onChange }) {
  const [selectedId, setSelectedId] = useState(""),
    [reviews, setReviews] = useState([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const current = useRef("");

  const selected = submissions.find((s) => s._id === selectedId);

  async function loadReviews(id) {
    try {
      const data = await api(`/submissions/${id}/reviews`);
      if (current.current === id) setReviews(data);
    } catch (err) {
      setError(err.message);
    }
  }

  function select(id) {
    current.current = id;
    setSelectedId(id);
    setReviews([]);
    setError("");
    loadReviews(id);
  }

  async function generate() {
    setBusy(true);
    setError("");
    try {
      await api(`/submissions/${selectedId}/reviews`, "POST");
      await loadReviews(selectedId);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function approve(reviewId, finalFeedback) {
    setError("");
    try {
      await api(`/reviews/${reviewId}/approve`, "PATCH", { finalFeedback });
      await onChange();
    } catch (err) {
      setError(err.message);
    }
    await loadReviews(selectedId);
  }

  return (
    <>
      <h1>Review dashboard</h1>
      <section className="panel list">
        <h2>Submissions</h2>
        {submissions.map((s) => (
          <button
            key={s._id}
            className={s._id === selectedId ? "" : "secondary"}
            disabled={busy}
            onClick={() => select(s._id)}
          >
            <span>{s.projectName}</span>
            <span>{s.status}</span>
          </button>
        ))}
        {!submissions.length && <p>No submissions yet.</p>}
      </section>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {selected && (
        <>
          <section className="panel">
            <h2>{selected.projectName}</h2>
            <p>Rubric: {selected.rubricId?.title}</p>
            <p>{selected.summary}</p>
            {selected.codeExcerpt && <pre className="output">{selected.codeExcerpt}</pre>}
            <button onClick={generate} disabled={busy}>
              {busy ? "Generating…" : "Generate AI draft"}
            </button>
          </section>
          {reviews.map((review) => (
            <ReviewCard key={review._id} review={review} onApprove={approve} />
          ))}
        </>
      )}
    </>
  );
}
