const express = require("express");

const {
  bookAppointment,
  getAppointments,
  cancelAppointment,
} = require("../controllers/appointmentController.js");

const { protect } = require("../middleware/auth.js");

const router = express.Router();

// All appointment APIs require login
router.use(protect);

router.post("/", bookAppointment);

router.get("/", getAppointments);

router.delete("/:id", cancelAppointment);

module.exports = router;