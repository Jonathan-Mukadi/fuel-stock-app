const express = require("express");
const router = express.Router();
const pool = require("../db");
const requireAdmin = require("../middlewares/requireAdmin");

// GET /api/products
router.get("/products", requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM product");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/products
router.post("/products", requireAdmin, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    await pool.query(
      "INSERT INTO product (name) VALUES (?)",
      [name]
    );

    res.status(201).json({ message: "Product created" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
