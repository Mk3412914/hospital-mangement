import React, { useEffect, useState } from "react";
import { UserAPI } from "../services/api.js";

function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    UserAPI.getPatients()
      .then((data) => setPatients(data.patients))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="main">
      <div className="page-header">
        <div className="eyebrow">Directory</div>
        <h1 className="page-title">Patients</h1>
        <p className="page-sub">Everyone currently registered as a patient in the system.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-line">Loading patients\u2026</div>
      ) : patients.length === 0 ? (
        <div className="empty-state">
          <div className="glyph">No patients yet</div>
          <p>Registered patients will appear here.</p>
        </div>
      ) : (
        <div className="directory-grid">
          {patients.map((p) => (
            <div className="person-card" key={p._id}>
              <div className="initials">{initials(p.name)}</div>
              <div className="name">{p.name}</div>
              <div className="meta">{p.email}</div>
              <div className="meta">
                {p.age ? `${p.age} yrs` : ""} {p.gender ? `\u00b7 ${p.gender}` : ""}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
