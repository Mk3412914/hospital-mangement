const User = require("../models/User");
async function getDoctors(req, res) {
  try {
    const filter = { role: "doctor" };
    if (req.query.specialization) {
      filter.specialization = new RegExp(req.query.specialization, "i");
    }
    const doctors = await User.find(filter).sort({ name: 1 });
    return res.json({ count: doctors.length, doctors });
  } catch (err) {
    console.error("[userController/getDoctors] - userController.js:11", err);
    return res.status(500).json({ message: "Server error while fetching doctors" });
  }
}

async function getPatients(req, res) {
  try {
    const patients = await User.find({ role: "patient" }).sort({ name: 1 });
    return res.json({ count: patients.length, patients });
  } catch (err) {
    console.error("[userController/getPatients] - userController.js:21", err);
    return res.status(500).json({ message: "Server error while fetching patients" });
  }
}

async function getMe(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ user });
  } catch (err) {
    console.error("[userController/getMe] - userController.js:32", err);
    return res.status(500).json({ message: "Server error while fetching profile" });
  }
}

module.exports = { getDoctors, getPatients, getMe };
