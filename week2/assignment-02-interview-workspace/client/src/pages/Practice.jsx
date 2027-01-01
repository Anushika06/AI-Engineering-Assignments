import React, { useState } from "react";
import { api } from "../services/api.js";
import ProfileSelect from "../components/ProfileSelect.jsx";

export default function Practice({ profiles }) {
  const [profileId, setProfileId] = useState(""),
    [questionCount, setQuestionCount] = useState(5),
    [practiceSet, setPracticeSet] = useState(null),
    [question, setQuestion] = useState(""),
    [answer, setAnswer] = useState(""),
    [rubric, setRubric] = useState("conceptual"),
    [review, setReview] = useState(null),
    [busy, setBusy] = useState(""),
    [error, setError] = useState("");

  function selectProfile(id) {
    setProfileId(id);
    setPracticeSet(null);
    setReview(null);
    setError("");
  }

  async function run(task, action) {
    setBusy(task);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  function generate(e) {
    e.preventDefault();
    run("generate", async () => {
      setPracticeSet(null);
      const body = { profileId, questionCount: Number(questionCount) };
      setPracticeSet(await api("/practice/generate", "POST", body));
    });
  }

  function submitAnswer(e) {
    e.preventDefault();
    run("review", async () => {
      setReview(null);
      setReview(await api("/practice/review", "POST", { profileId, question, answer, rubric }));
    });
  }

  return (
    <>
      <h1>Practice</h1>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <section className="panel">
        <h2>Question set</h2>
        <form onSubmit={generate}>
          <div className="formgrid">
            <ProfileSelect profiles={profiles} value={profileId} onChange={selectProfile} disabled={!!busy} />
            <label>
              Number of questions
              <input
                type="number"
                min="1"
                max="10"
                required
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
              />
            </label>
          </div>
          <button disabled={!profileId || !!busy}>
            {busy === "generate" ? "Generating…" : "Generate questions"}
          </button>
        </form>
        {practiceSet && <p className="output">{practiceSet.questionsText}</p>}
      </section>
      <section className="panel">
        <h2>Answer review</h2>
        <form onSubmit={submitAnswer}>
          <label>
            Question
            <input
              name="question"
              required
              maxLength={1000}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </label>
          <label>
            Your answer
            <textarea
              name="answer"
              required
              maxLength={5000}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
          </label>
          <label>
            Rubric
            <select name="rubric" value={rubric} onChange={(e) => setRubric(e.target.value)}>
              <option value="conceptual">Conceptual interview</option>
              <option value="coding">Coding interview</option>
            </select>
          </label>
          <button disabled={!profileId || !!busy}>{busy === "review" ? "Reviewing…" : "Get feedback"}</button>
        </form>
        {review && (
          <div className="bubble">
            <strong>Feedback</strong>
            <p>{review.feedback}</p>
          </div>
        )}
      </section>
    </>
  );
}
