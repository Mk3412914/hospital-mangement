const jwt = require("jsonwebtoken");
const User = require("../models/User");

const signToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in .env");
  }

  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    }
  );
};

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  role: user.role,
  phone: user.phone,
  specialization: user.specialization,
});

exports.register = async (req, res) => {
  try {
    const {
      name,
      username,
      email,
      password,
      role,
      phone,
      specialization,
    } = req.body;

    if (!name || !username || !email || !password || !role) {
      return res.status(400).json({
        message:
          "name, username, email, password and role are required",
      });
    }

    if (!["patient", "doctor"].includes(role)) {
      return res.status(400).json({
        message: "role must be 'patient' or 'doctor'",
      });
    }

    const normalizedUsername = username.trim().toLowerCase();
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await User.findOne({
      $or: [
        { username: normalizedUsername },
        { email: normalizedEmail },
      ],
    });

    if (existing) {
      return res.status(409).json({
        message: "Username or email already registered",
      });
    }

    const user = await User.create({
      name: name.trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      password,
      role,
      phone,
      specialization,
    });

    const token = signToken(user);

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error("REGISTER ERROR: - authController.js:90", err);

    res.status(500).json({
      message: "Registration failed",
      error: err.message,
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "username and password are required",
      });
    }

    const normalizedUsername = username.trim().toLowerCase();

    const user = await User.findOne({
      username: normalizedUsername,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid username or password",
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid username or password",
      });
    }

    const token = signToken(user);

    res.json({
      message: "Login successful",
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error("LOGIN ERROR: - authController.js:137", err);

    res.status(500).json({
      message: "Login failed",
      error: err.message,
    });
  }
};

exports.getMe = async (req, res) => {
  res.json({
    user: sanitizeUser(req.user),
  });
};