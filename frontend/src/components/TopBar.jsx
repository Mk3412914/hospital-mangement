import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function TopBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="topbar">
      <Link to="/" className="brand">
        <span className="brand-mark" />
        Meridian Health
      </Link>

      {user && (
        <nav className="nav">
          <NavLink to="/appointments" className={({ isActive }) => (isActive ? "active" : "")}>
            Appointments
          </NavLink>
          {user.role === "patient" && (
            <>
              <NavLink to="/doctors" className={({ isActive }) => (isActive ? "active" : "")}>
                Find a doctor
              </NavLink>
            </>
          )}
          {user.role === "doctor" && (
            <NavLink to="/patients" className={({ isActive }) => (isActive ? "active" : "")}>
              Patients
            </NavLink>
          )}
          <span className="pill">{user.role}</span>
          <button className="logout-btn" onClick={handleLogout}>
            Sign out
          </button>
        </nav>
      )}
    </header>
  );
}
