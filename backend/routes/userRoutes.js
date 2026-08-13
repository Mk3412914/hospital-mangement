const express = require("express");

const {
  getDoctors,
  getPatients,
} = require("../controllers/userController");

const { protect } = require("../middleware/auth.js");

const router = express.Router();

router.get("/doctors", protect, getDoctors);

router.get("/patients", protect, getPatients);

module.exports = router;