import React, { useRef, useState } from "react";
import { api } from "../services/api.js";

export default function AiPlanner({ goals, onSaved }) {
  const [goalId, setGoalId] = useState(""),
    [draft, setDraft] = useState(null),
    [busy, setBusy] = useState(""),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const selected = useRef("");

  function selectGoal(id) {
    selected.current = id;
    setGoalId(id);
    setDraft(null);
    setError("");
    setNotice("");
  }

  async function preview() {
    const requested = goalId;
    setBusy("preview");
    setError("");
    setNotice("");
    setDraft(null);
    try {
      const data = await api("/plans/preview", "POST", { goalId: requested });
      if (selected.current === requested) setDraft(data);
    } catch (err) {
      if (selected.current === requested) setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function confirmDraft() {
    setBusy("save");
    setError("");
    try {
      const { goalId, goalVersion, generatedPlan, previewId } = draft;
      await api("/plans/confirm", "POST", { goalId, goalVersion, generatedPlan, previewId });
      setDraft(null);
      setNotice("Plan saved.");
      await onSaved();
    } catch (err) {
      if (err.status === 409) setDraft(null);
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="panel">
      <h2>Generate with AI</h2>
      <label>
        Goal to plan for
        <select value={goalId} disabled={!!busy} onChange={(e) => selectGoal(e.target.value)}>
          <option value="">Select a goal</option>
          {goals.map((g) => (
            <option key={g._id} value={g._id}>
              {g.subject} · due {g.deadline.slice(0, 10)}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      {draft && (
        <>
          <p>
            <span className="tag">Preview, not saved</span> {draft.days} days, {draft.availableHours} hours
            available
          </p>
          <label>
            Review and edit before saving
            <textarea
              className="draft"
              maxLength={50000}
              value={draft.generatedPlan}
              onChange={(e) => setDraft({ ...draft, generatedPlan: e.target.value })}
            />
          </label>
        </>
      )}
      <div className="actions">
        <button type="button" disabled={!goalId || !!busy} onClick={preview}>
          {busy === "preview" ? "Generating…" : draft ? "Regenerate" : "Preview plan"}
        </button>
        {draft && (
          <>
            <button type="button" disabled={!!busy || !draft.generatedPlan.trim()} onClick={confirmDraft}>
              {busy === "save" ? "Saving…" : "Confirm and save"}
            </button>
            <button type="button" className="secondary" disabled={!!busy} onClick={() => setDraft(null)}>
              Discard
            </button>
          </>
        )}
      </div>
    </section>
  );
}
