import React, { useEffect, useState } from "react";
import { api } from "../services/api.js";
import ProfileSelect from "../components/ProfileSelect.jsx";

export default function History({ profiles }) {
  const [profileId, setProfileId] = useState(""),
    [reviews, setReviews] = useState(null),
    [error, setError] = useState("");

  useEffect(() => {
    setReviews(null);
    setError("");
    if (!profileId) return;
    let cancelled = false;
    api(`/profiles/${profileId}/reviews`)
      .then((data) => !cancelled && setReviews(data))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [profileId]);

  return (
    <>
      <h1>Feedback history</h1>
      <section className="panel">
        <ProfileSelect profiles={profiles} value={profileId} onChange={setProfileId} />
      </section>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {reviews?.map((r) => (
        <article key={r._id} className="panel">
          <span className="tag">{r.rubric}</span>
          <h2>{r.question}</h2>
          <p>Your answer: {r.answer}</p>
          <p className="output">{r.feedback}</p>
          <small>{new Date(r.createdAt).toLocaleString()}</small>
        </article>
      ))}
      {reviews?.length === 0 && <p>No reviews for this profile yet.</p>}
    </>
  );
}
