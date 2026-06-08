const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();
const pool = require("../db");

// POST /api/auth/login
router.post("/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "username and password are required" });
    }

    const [rows] = await pool.query(
      "SELECT id, username, password_hash FROM admin_user WHERE username = ?",
      [username]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);

    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // on “connecte” l’utilisateur via la session
    req.session.admin = { id: user.id, username: user.username };

    res.json({ message: "Logged in", admin: { id: user.id, username: user.username } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/logout
router.post("/auth/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Logged out" });
  });
});

// GET /api/auth/me
router.get("/auth/me", (req, res) => {
  if (!req.session.admin) return res.status(401).json({ message: "Not logged in" });
  res.json({ admin: req.session.admin });
});

module.exports = router;
