import React, { useState } from "react";

function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "2-digit", year: "numeric" });
}

export default function AppointmentTicket({ appointment, viewerRole, onCancel }) {
  const [cancelling, setCancelling] = useState(false);
  const counterpart = viewerRole === "patient" ? appointment.doctor : appointment.patient;
  const counterpartLabel = viewerRole === "patient" ? "Dr." : "Patient";

  async function handleCancel() {
    setCancelling(true);
    try {
      await onCancel(appointment._id);
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="ticket">
      <div className="time-block">
        <span className="time">{formatTime(appointment.date)}</span>
        <span className="date">{formatDate(appointment.date)}</span>
      </div>

      <div className="details">
        <div className="with">
          {counterpartLabel} {counterpart?.name || "Unknown"}
          {viewerRole === "patient" && appointment.doctor?.specialization
            ? ` \u2014 ${appointment.doctor.specialization}`
            : ""}
        </div>
        {appointment.reason && <div className="reason">{appointment.reason}</div>}
      </div>

      <div className="ticket-actions">
        <span className={`status-badge status-${appointment.status}`}>{appointment.status}</span>
        {appointment.status === "booked" && (
          <button className="btn btn-danger-outline" onClick={handleCancel} disabled={cancelling}>
            {cancelling ? "Cancelling\u2026" : "Cancel"}
          </button>
        )}
      </div>
    </div>
  );
}
