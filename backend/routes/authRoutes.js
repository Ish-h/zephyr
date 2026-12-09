// ============================================================
// routes/authRoutes.js
// Mounted at /api/auth in server.js.
//   POST /api/auth/login  → check email + password, return a JWT
//   GET  /api/auth/me     → return the logged-in user (protected)
// ============================================================

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../lib/prisma");
const requireAuth = require("../middleware/authMiddleware");

const router = express.Router();

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    // req.body exists because server.js uses express.json().
    const { email, password } = req.body || {};

    // Basic validation: both fields must be non-empty strings.
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // Normalise the email so "Admin@Site.com " and "admin@site.com" match.
    const normalisedEmail = String(email).trim().toLowerCase();

    // Look up the user by email.
    const user = await prisma.user.findUnique({
      where: { email: normalisedEmail },
    });

    // Same message for "no user" and "wrong password".
    // This stops attackers from discovering which emails exist.
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // bcrypt.compare hashes the typed password with the stored salt
    // and checks whether it matches the stored hash.
    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Create a signed token. The payload is readable by anyone,
    // so only put non-secret data in it (the user id).
    const token = jwt.sign(
      { userId: user.id },          // payload
      process.env.JWT_SECRET,       // secret used to sign
      { expiresIn: "1d" }           // token dies after 1 day
    );

    res.status(200).json({
      token,
      user: { id: user.id, email: user.email },
    });
  } catch (error) {
    // Pass unexpected errors to the central error handler in server.js.
    next(error);
  }
});

// GET /api/auth/me — used to check "is this token still valid?"
// and to restore the logged-in user in the frontend later.
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, createdAt: true }, // never select password
    });

    if (!user) {
      return res.status(401).json({ message: "User no longer exists." });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
