const jwt = require("jsonwebtoken");
const User = require("../models/User");

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function publicUser(user) {
  return {
    id: user._id,
    username: user.username,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    specialization: user.specialization,
    age: user.age,
    gender: user.gender,
  };
}
async function register(req, res) {
  try {
    const { username, password, name, email, phone, role, specialization, age, gender } = req.body;

    if (!username || !password || !name || !email || !role) {
      return res.status(400).json({ message: "username, password, name, email and role are required" });
    }

    if (!["doctor", "patient"].includes(role)) {
      return res.status(400).json({ message: "role must be either 'doctor' or 'patient'" });
    }

    const existing = await User.findOne({
      $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }],
    });
    if (existing) {
      return res.status(409).json({ message: "A user with that username or email already exists" });
    }

    const user = await User.create({
      username,
      password,
      name,
      email,
      phone,
      role,
      specialization,
      age,
      gender,
    });

    const token = signToken(user);
    return res.status(201).json({ message: "User registered successfully", token, user: publicUser(user) });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    console.error("[authController/register] - authController.js:62", err);
    return res.status(500).json({ message: "Server error while registering user" });
  }
}
async function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "username and password are required" });
    }

    const user = await User.findOne({ username: username.toLowerCase() }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const token = signToken(user);
    return res.json({ message: "Login successful", token, user: publicUser(user) });
  } catch (err) {
    console.error("[authController/login] - authController.js:87", err);
    return res.status(500).json({ message: "Server error while logging in" });
  }
}

module.exports = { register, login };
