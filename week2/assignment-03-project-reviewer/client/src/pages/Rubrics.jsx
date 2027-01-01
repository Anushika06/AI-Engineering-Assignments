import React, { useState } from "react";
import { api } from "../services/api.js";

const empty = { title: "", assignmentInstructions: "", criteria: "" };

function parseCriteria(text) {
  return text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const [name, ...rest] = line.split(":");
      return { name: name.trim(), description: rest.join(":").trim() };
    });
}

export default function Rubrics({ rubrics, onCreated }) {
  const [form, setForm] = useState(empty),
    [error, setError] = useState("");

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/rubrics", "POST", { ...form, criteria: parseCriteria(form.criteria) });
      setForm(empty);
      await onCreated();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>Rubrics</h1>
      <section className="panel">
        <h2>New rubric</h2>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <form onSubmit={submit}>
          <label>
            Title
            <input name="title" required value={form.title} onChange={set("title")} />
          </label>
          <label>
            Assignment instructions
            <textarea
              name="instructions"
              required
              value={form.assignmentInstructions}
              onChange={set("assignmentInstructions")}
            />
          </label>
          <label>
            Criteria, one per line as name: description
            <textarea name="criteria" required value={form.criteria} onChange={set("criteria")} />
          </label>
          <button>Save rubric</button>
        </form>
      </section>
      <div className="cards">
        {rubrics.map((r) => (
          <article key={r._id}>
            <h2>{r.title}</h2>
            <p>{r.assignmentInstructions}</p>
            <ul>
              {r.criteria.map((c) => (
                <li key={c.name}>
                  <strong>{c.name}</strong>: {c.description}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </>
  );
}
