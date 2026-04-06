const User = require("../models/user.model");
const jwt = require("jsonwebtoken");

const ROLE_VALUES = new Set(["admin", "teacher", "student"]);
const ROLE_LABELS = {
  admin: "Administrator",
  teacher: "Teacher",
  student: "Student"
};

const generateToken = (id, name, email, role) => {
  return jwt.sign({ id, name, email, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, username, password, role } = req.body;
    const uname = name || username || email;

    if (!uname || !password || !role) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }
    if (!ROLE_VALUES.has(role)) {
      return res.status(400).json({ success: false, message: "Invalid role. Allowed: admin, teacher, student" });
    }

    const { id } = await User.create({ name: uname, email: email || uname, password, role });
    res.status(201).json({
      success: true,
      data: { id, name: uname, email: email || uname, role },
      message: "User registered successfully"
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "Email already taken" });
    }
    next(err);
  }
};

exports.login = async (req, res, next) => {
  console.log("🔑  Login request for:", req.body.email || req.body.username);
  try {
    const { email, username, password, expectedRole, role } = req.body;
    // Accept username or email — both mapped to the same lookup
    const loginIdentifier = email || username;

    const requestedRole =
      typeof expectedRole === "string" && expectedRole.trim()
        ? expectedRole.trim().toLowerCase()
        : typeof role === "string" && role.trim()
        ? role.trim().toLowerCase()
        : null;

    if (!loginIdentifier || !password) {
      return res.status(400).json({ success: false, message: "Missing username/email or password" });
    }
    if (requestedRole && !ROLE_VALUES.has(requestedRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role option. Allowed values: admin, teacher, student"
      });
    }

    const user = await User.findByEmail(loginIdentifier);
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await User.comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    if (requestedRole && user.role !== requestedRole) {
      return res.status(403).json({
        success: false,
        message: `Role mismatch: this account is registered as ${ROLE_LABELS[user.role] || user.role}.`
      });
    }

    const token = generateToken(user.id, user.name, user.email, user.role);

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          username: user.name,   // frontend uses 'username' field
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findByEmail(req.user.email || req.user.name);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json({
      success: true,
      data: {
        id: user.id,
        username: user.name,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
};