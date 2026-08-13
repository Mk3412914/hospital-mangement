const express = require("express");

const {
  bookAppointment,
  getAppointments,
  cancelAppointment,
} = require("../controllers/appointmentController");

const { protect } = require("../middleware/auth");

const router = express.Router();

// All appointment APIs require authentication
router.use(protect);

router.post("/", bookAppointment);

router.get("/", getAppointments);

router.delete("/:id", cancelAppointment);

module.exports = router;