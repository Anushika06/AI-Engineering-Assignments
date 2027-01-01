import React from "react";

export default function ProfileSelect({ profiles, value, onChange, disabled }) {
  return (
    <label>
      Profile
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select a profile</option>
        {profiles.map((p) => (
          <option key={p._id} value={p._id}>
            {p.role} · {p.experienceLevel}
          </option>
        ))}
      </select>
    </label>
  );
}
