import React, { useState } from "react";
import { api } from "../services/api.js";

const empty = { role: "", experienceLevel: "Beginner", topics: "" };

export default function Profiles({ profiles, onCreated }) {
  const [form, setForm] = useState(empty),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const topics = form.topics.split(",").map((t) => t.trim()).filter(Boolean);
      await api("/profiles", "POST", { ...form, topics });
      setForm(empty);
      await onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Interview profiles</h1>
      <section className="panel">
        <h2>New profile</h2>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <form onSubmit={submit}>
          <div className="formgrid">
            <label>
              Role
              <input required value={form.role} onChange={set("role")} />
            </label>
            <label>
              Experience level
              <select value={form.experienceLevel} onChange={set("experienceLevel")}>
                {["Beginner", "Intermediate", "Advanced"].map((level) => (
                  <option key={level}>{level}</option>
                ))}
              </select>
            </label>
            <label>
              Topics (comma separated)
              <input required value={form.topics} onChange={set("topics")} />
            </label>
          </div>
          <button disabled={busy}>{busy ? "Saving…" : "Add profile"}</button>
        </form>
      </section>
      <div className="cards">
        {profiles.map((p) => (
          <article key={p._id}>
            <span className="tag">{p.experienceLevel}</span>
            <h2>{p.role}</h2>
            <p>{p.topics.join(", ")}</p>
          </article>
        ))}
      </div>
      {!profiles.length && <p>No profiles yet.</p>}
    </>
  );
}
