const User = require("../models/User");

const publicFields =
  "name username email role phone specialization createdAt";

exports.getDoctors = async (req, res) => {
  try {
    const doctors = await User.find({
      role: "doctor",
    })
      .select(publicFields)
      .sort("name");

    res.json({
      count: doctors.length,
      doctors,
    });
  } catch (err) {
    console.error("GET DOCTORS ERROR: - userController.js:19", err);

    res.status(500).json({
      message: "Failed to fetch doctors",
      error: err.message,
    });
  }
};

exports.getPatients = async (req, res) => {
  try {
    const patients = await User.find({
      role: "patient",
    })
      .select(publicFields)
      .sort("name");

    res.json({
      count: patients.length,
      patients,
    });
  } catch (err) {
    console.error("GET PATIENTS ERROR: - userController.js:41", err);

    res.status(500).json({
      message: "Failed to fetch patients",
      error: err.message,
    });
  }
};