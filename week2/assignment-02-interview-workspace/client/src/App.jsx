import React, { useEffect, useState } from "react";
import { api } from "./services/api.js";
import Profiles from "./pages/Profiles.jsx";
import Practice from "./pages/Practice.jsx";
import History from "./pages/History.jsx";

const PAGES = ["Profiles", "Practice", "History"];

export default function App() {
  const [page, setPage] = useState("Profiles"),
    [profiles, setProfiles] = useState([]),
    [error, setError] = useState("");

  async function loadProfiles() {
    try {
      setProfiles(await api("/profiles"));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadProfiles();
  }, []);

  return (
    <div className="layout">
      <aside>
        <div className="brand">
          Interview <span>Prep</span>
        </div>
        <nav>
          {PAGES.map((name) => (
            <button key={name} className={page === name ? "active" : ""} onClick={() => setPage(name)}>
              {name}
            </button>
          ))}
        </nav>
      </aside>
      <main>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {page === "Profiles" && <Profiles profiles={profiles} onCreated={loadProfiles} />}
        {page === "Practice" && <Practice profiles={profiles} />}
        {page === "History" && <History profiles={profiles} />}
      </main>
    </div>
  );
}
