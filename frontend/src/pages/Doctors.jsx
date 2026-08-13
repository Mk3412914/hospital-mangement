import React, { useEffect, useState } from "react";
import { UserAPI, AppointmentAPI } from "../services/api.js";

function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ date: "", time: "", reason: "" });
  const [booking, setBooking] = useState(false);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    UserAPI.getDoctors()
      .then((data) => setDoctors(data.doctors))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function openBooking(doctor) {
    setSelected(doctor);
    setSuccess("");
    setError("");
    setForm({ date: "", time: "", reason: "" });
  }

  async function handleBook(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!form.date || !form.time) {
      setError("Please choose a date and time");
      return;
    }
    setBooking(true);
    try {
      const isoDate = new Date(`${form.date}T${form.time}`).toISOString();
      await AppointmentAPI.book({ doctorId: selected._id, date: isoDate, reason: form.reason });
      setSuccess(`Appointment booked with Dr. ${selected.name}.`);
      setSelected(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBooking(false);
    }
  }

  return (
    <div className="main">
      <div className="page-header">
        <div className="eyebrow">Directory</div>
        <h1 className="page-title">Find a doctor</h1>
        <p className="page-sub">Browse available doctors by specialization and book a time that works for you.</p>
      </div>

      {success && <div className="alert alert-success">{success}</div>}
      {error && !selected && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-line">Loading doctors\u2026</div>
      ) : doctors.length === 0 ? (
        <div className="empty-state">
          <div className="glyph">No doctors yet</div>
          <p>Check back once doctors have registered on the system.</p>
        </div>
      ) : (
        <div className="directory-grid">
          {doctors.map((doc) => (
            <div className="person-card" key={doc._id}>
              <div className="initials">{initials(doc.name)}</div>
              <div className="name">Dr. {doc.name}</div>
              <div className="meta">{doc.email}</div>
              <span className="tag">{doc.specialization}</span>
              <div style={{ marginTop: 14 }}>
                <button className="btn btn-primary" onClick={() => openBooking(doc)}>
                  Book appointment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="card" style={{ marginTop: 26 }}>
          <div style={{ fontWeight: 600, marginBottom: 14 }}>
            Book with Dr. {selected.name} &middot; {selected.specialization}
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleBook}>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="date">Date</label>
                <input
                  id="date"
                  type="date"
                  value={form.date}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="time">Time</label>
                <input
                  id="time"
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="reason">Reason for visit</label>
              <textarea
                id="reason"
                placeholder="Briefly describe why you're booking this appointment"
                value={form.reason}
                onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
              />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-primary" type="submit" disabled={booking}>
                {booking ? "Booking\u2026" : "Confirm booking"}
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => setSelected(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
