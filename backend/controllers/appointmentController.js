const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const User = require("../models/User");


async function bookAppointment(req, res) {
  try {
    const { doctorId, date, reason } = req.body;

    if (!doctorId || !date) {
      return res.status(400).json({ message: "doctorId and date are required" });
    }
    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({ message: "doctorId is not a valid id" });
    }

    const appointmentDate = new Date(date);
    if (isNaN(appointmentDate.getTime())) {
      return res.status(400).json({ message: "date is not a valid date" });
    }
    if (appointmentDate < new Date()) {
      return res.status(400).json({ message: "Cannot book an appointment in the past" });
    }

    const doctor = await User.findOne({ _id: doctorId, role: "doctor" });
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const appointment = await Appointment.create({
      patient: req.user.id,
      doctor: doctorId,
      date: appointmentDate,
      reason,
      status: "booked",
    });

    const populated = await appointment.populate([
      { path: "patient", select: "name email username" },
      { path: "doctor", select: "name email username specialization" },
    ]);

    return res.status(201).json({ message: "Appointment booked successfully", appointment: populated });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "This doctor already has a booked appointment at that exact time" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    console.error("[appointmentController/bookAppointment] - appointmentController.js:51", err);
    return res.status(500).json({ message: "Server error while booking appointment" });
  }
}

async function cancelAppointment(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid appointment id" });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    const isParticipant =
      appointment.patient.toString() === req.user.id || appointment.doctor.toString() === req.user.id;
    if (!isParticipant) {
      return res.status(403).json({ message: "You are not part of this appointment" });
    }

    if (appointment.status === "cancelled") {
      return res.status(409).json({ message: "Appointment is already cancelled" });
    }

    appointment.status = "cancelled";
    appointment.cancelledAt = new Date();
    appointment.cancelReason = req.body.reason || "";
    await appointment.save();

    return res.json({ message: "Appointment cancelled successfully", appointment });
  } catch (err) {
    console.error("[appointmentController/cancelAppointment] - appointmentController.js:85", err);
    return res.status(500).json({ message: "Server error while cancelling appointment" });
  }
}

async function getAppointments(req, res) {
  try {
    const filter = {};
    if (req.user.role === "patient") filter.patient = req.user.id;
    if (req.user.role === "doctor") filter.doctor = req.user.id;
    if (req.query.status) filter.status = req.query.status;

    const appointments = await Appointment.find(filter)
      .populate("patient", "name email username")
      .populate("doctor", "name email username specialization")
      .sort({ date: 1 });

    return res.json({ count: appointments.length, appointments });
  } catch (err) {
    console.error("[appointmentController/getAppointments] - appointmentController.js:104", err);
    return res.status(500).json({ message: "Server error while fetching appointments" });
  }
}

module.exports = { bookAppointment, cancelAppointment, getAppointments };
