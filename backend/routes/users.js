const express = require("express");
const { getDoctors, getPatients, getMe } = require("../controllers/userController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/doctors", requireAuth, getDoctors);

router.get("/patients", requireAuth, getPatients);

router.get("/me", requireAuth, getMe);

module.exports = router;
