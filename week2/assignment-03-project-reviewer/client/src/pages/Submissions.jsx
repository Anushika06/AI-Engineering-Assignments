import React, { useState } from "react";
import { api } from "../services/api.js";

const empty = { rubricId: "", projectName: "", summary: "", codeExcerpt: "" };

export default function Submissions({ rubrics, submissions, onCreated }) {
  const [form, setForm] = useState(empty),
    [error, setError] = useState("");

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/submissions", "POST", form);
      setForm(empty);
      await onCreated();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>Submissions</h1>
      <section className="panel">
        <h2>New submission</h2>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <form onSubmit={submit}>
          <label>
            Rubric
            <select name="rubric" required value={form.rubricId} onChange={set("rubricId")}>
              <option value="">Select a rubric</option>
              {rubrics.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Project name
            <input name="projectName" required value={form.projectName} onChange={set("projectName")} />
          </label>
          <label>
            Summary
            <textarea name="summary" required value={form.summary} onChange={set("summary")} />
          </label>
          <label>
            Code excerpt (optional)
            <textarea name="codeExcerpt" value={form.codeExcerpt} onChange={set("codeExcerpt")} />
          </label>
          <button>Add submission</button>
        </form>
      </section>
      <div className="cards">
        {submissions.map((s) => (
          <article key={s._id}>
            <span className="tag">{s.status}</span>
            <h2>{s.projectName}</h2>
            <p>{s.summary}</p>
          </article>
        ))}
      </div>
    </>
  );
}
