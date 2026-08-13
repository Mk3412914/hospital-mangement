import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import TopBar from "./components/TopBar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Doctors from "./pages/Doctors.jsx";
import Patients from "./pages/Patients.jsx";
import Appointments from "./pages/Appointments.jsx";
import { useAuth } from "./context/AuthContext.jsx";

export default function App() {
  const { user, ready } = useAuth();

  if (!ready) return null;

  return (
    <div className="app-shell">
      <TopBar />
      <Routes>
        <Route path="/" element={<Navigate to={user ? "/appointments" : "/login"} replace />} />
        <Route path="/login" element={user ? <Navigate to="/appointments" replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/appointments" replace /> : <Register />} />

        <Route
          path="/appointments"
          element={
            <ProtectedRoute>
              <Appointments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctors"
          element={
            <ProtectedRoute roles={["patient"]}>
              <Doctors />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients"
          element={
            <ProtectedRoute roles={["doctor"]}>
              <Patients />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to={user ? "/appointments" : "/login"} replace />} />
      </Routes>
    </div>
  );
}
