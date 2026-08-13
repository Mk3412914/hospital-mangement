require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/auth.js");
const userRoutes = require("./routes/users.js");
const appointmentRoutes = require("./routes/appointments.js");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "hospital-appointment-system" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/appointments", appointmentRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});
app.use((err, req, res, next) => {
  console.error("[unhandled] - server.js:27", err);
  res.status(500).json({ message: "Unexpected server error" });
});

const PORT = process.env.PORT || 5001;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[server] Hospital Appointment System API listening on port ${PORT} - server.js:35`);
  });
});

module.exports = app;
