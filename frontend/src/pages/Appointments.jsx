import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppointmentAPI } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import AppointmentTicket from "../components/AppointmentTicket.jsx";

const FILTERS = [
  { key: "", label: "All" },
  { key: "booked", label: "Booked" },
  { key: "cancelled", label: "Cancelled" },
  { key: "completed", label: "Completed" },
];

export default function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(status) {
    setLoading(true);
    setError("");
    try {
      const data = await AppointmentAPI.list(status);
      setAppointments(data.appointments);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function handleCancel(id) {
    try {
      await AppointmentAPI.cancel(id);
      setAppointments((prev) =>
        prev.map((a) => (a._id === id ? { ...a, status: "cancelled" } : a))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="main">
      <div className="page-header">
        <div className="eyebrow">Schedule</div>
        <h1 className="page-title">Your appointments</h1>
        <p className="page-sub">
          {user?.role === "patient"
            ? "Every appointment you've booked, cancelled, or completed."
            : "Every appointment booked with you by patients."}
        </p>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div style={{ display: "flex", gap: 8 }}>
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className="btn btn-ghost"
              style={filter === f.key ? { background: "var(--ink)", color: "#fff", borderColor: "var(--ink)" } : {}}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        {user?.role === "patient" && (
          <Link to="/doctors" className="btn btn-primary">
            + Book appointment
          </Link>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-line">Loading appointments\u2026</div>
      ) : appointments.length === 0 ? (
        <div className="empty-state">
          <div className="glyph">Nothing scheduled</div>
          <p>
            {user?.role === "patient"
              ? "You haven't booked any appointments yet."
              : "No patients have booked with you yet."}
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {appointments.map((appt) => (
            <AppointmentTicket key={appt._id} appointment={appt} viewerRole={user?.role} onCancel={handleCancel} />
          ))}
        </div>
      )}
    </div>
  );
}
