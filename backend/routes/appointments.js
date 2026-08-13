const express = require("express");
const {
  bookAppointment,
  cancelAppointment,
  getAppointments,
} = require("../controllers/appointmentController");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.post("/", requireAuth, requireRole("patient"), bookAppointment);

router.patch("/:id/cancel", requireAuth, cancelAppointment);

router.get("/", requireAuth, getAppointments);

module.exports = router;
