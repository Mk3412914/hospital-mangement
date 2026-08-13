const Appointment = require("../models/Appointment");
const User = require("../models/User");

const userFields =
  "name username email role specialization phone";

exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, time, reason } = req.body;

    if (req.user.role !== "patient") {
      return res.status(403).json({
        message: "Only patients can book appointments",
      });
    }

    if (!doctorId || !date || !time) {
      return res.status(400).json({
        message: "doctorId, date and time are required",
      });
    }

    const doctor = await User.findOne({
      _id: doctorId,
      role: "doctor",
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    const clash = await Appointment.findOne({
      doctor: doctorId,
      date,
      time,
      status: "booked",
    });

    if (clash) {
      return res.status(409).json({
        message:
          "This slot is already booked for the selected doctor",
      });
    }

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      date,
      time,
      reason,
    });

    const populated = await appointment.populate([
      {
        path: "patient",
        select: userFields,
      },
      {
        path: "doctor",
        select: userFields,
      },
    ]);

    return res.status(201).json({
      message: "Appointment booked successfully",
      appointment: populated,
    });
  } catch (err) {
    console.error("BOOK APPOINTMENT ERROR: - appointmentController.js:72", err);

    res.status(500).json({
      message: "Failed to book appointment",
      error: err.message,
    });
  }
};

exports.getAppointments = async (req, res) => {
  try {
    const filter =
      req.user.role === "doctor"
        ? { doctor: req.user._id }
        : { patient: req.user._id };

    const appointments = await Appointment.find(filter)
      .populate("patient", userFields)
      .populate("doctor", userFields)
      .sort({ date: 1, time: 1 });

    res.json({
      count: appointments.length,
      appointments,
    });
  } catch (err) {
    console.error("GET APPOINTMENTS ERROR: - appointmentController.js:98", err);

    res.status(500).json({
      message: "Failed to fetch appointments",
      error: err.message,
    });
  }
};

exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    const isOwner =
      appointment.patient.toString() ===
        req.user._id.toString() ||
      appointment.doctor.toString() ===
        req.user._id.toString();

    if (!isOwner) {
      return res.status(403).json({
        message: "Not authorized to cancel this appointment",
      });
    }

    if (appointment.status === "cancelled") {
      return res.status(400).json({
        message: "Appointment is already cancelled",
      });
    }

    appointment.status = "cancelled";

    await appointment.save();

    res.json({
      message: "Appointment cancelled successfully",
      appointment,
    });
  } catch (err) {
    console.error("CANCEL APPOINTMENT ERROR: - appointmentController.js:144", err);

    res.status(500).json({
      message: "Failed to cancel appointment",
      error: err.message,
    });
  }
};