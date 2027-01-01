import React, { useCallback, useEffect, useState } from "react";
import { api } from "./services/api.js";
import Reviews from "./pages/Reviews.jsx";
import Rubrics from "./pages/Rubrics.jsx";
import Submissions from "./pages/Submissions.jsx";

const PAGES = ["Reviews", "Submissions", "Rubrics"];

export default function App() {
  const [page, setPage] = useState("Reviews"),
    [rubrics, setRubrics] = useState([]),
    [submissions, setSubmissions] = useState([]),
    [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [r, s] = await Promise.all([api("/rubrics"), api("/submissions")]);
      setRubrics(r);
      setSubmissions(s);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="layout">
      <aside>
        <div className="brand">
          Project <span>Review</span>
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
        {page === "Reviews" && <Reviews submissions={submissions} onChange={load} />}
        {page === "Submissions" && (
          <Submissions rubrics={rubrics} submissions={submissions} onCreated={load} />
        )}
        {page === "Rubrics" && <Rubrics rubrics={rubrics} onCreated={load} />}
      </main>
    </div>
  );
}
