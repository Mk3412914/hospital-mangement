import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthAPI } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const initialForm = {
  role: "patient",
  username: "",
  password: "",
  name: "",
  email: "",
  phone: "",
  specialization: "",
  age: "",
  gender: "",
};

export default function Register() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function setRole(role) {
    setForm((f) => ({ ...f, role }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = { ...form };
      if (payload.role === "doctor") {
        delete payload.age;
        delete payload.gender;
      } else {
        delete payload.specialization;
        if (payload.age) payload.age = Number(payload.age);
      }
      const data = await AuthAPI.register(payload);
      login(data.token, data.user);
      navigate("/appointments");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card" style={{ maxWidth: 460 }}>
        <div className="brand">
          <span className="brand-mark" />
          Meridian Health
        </div>
        <h1>Create your account</h1>
        <p className="auth-sub">Register as a patient or a doctor to get started.</p>

        <div className="role-toggle">
          <button type="button" className={form.role === "patient" ? "active" : ""} onClick={() => setRole("patient")}>
            Patient
          </button>
          <button type="button" className={form.role === "doctor" ? "active" : ""} onClick={() => setRole("doctor")}>
            Doctor
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input id="name" value={form.name} onChange={update("name")} required />
            </div>
            <div className="field">
              <label htmlFor="username">Username</label>
              <input id="username" value={form.username} onChange={update("username")} required minLength={3} />
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={form.email} onChange={update("email")} required />
            </div>
            <div className="field">
              <label htmlFor="phone">Phone</label>
              <input id="phone" value={form.phone} onChange={update("phone")} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={form.password} onChange={update("password")} required minLength={6} />
          </div>

          {form.role === "doctor" ? (
            <div className="field">
              <label htmlFor="specialization">Specialization</label>
              <input
                id="specialization"
                placeholder="e.g. Cardiology"
                value={form.specialization}
                onChange={update("specialization")}
                required
              />
            </div>
          ) : (
            <div className="grid-2">
              <div className="field">
                <label htmlFor="age">Age</label>
                <input id="age" type="number" min="0" value={form.age} onChange={update("age")} required />
              </div>
              <div className="field">
                <label htmlFor="gender">Gender</label>
                <select id="gender" value={form.gender} onChange={update("gender")}>
                  <option value="">Prefer not to say</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          )}

          <button className="btn btn-primary btn-block" type="submit" disabled={loading} style={{ marginTop: 6 }}>
            {loading ? "Creating account\u2026" : "Create account"}
          </button>
        </form>

        <div className="auth-switch">
          Already registered? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
