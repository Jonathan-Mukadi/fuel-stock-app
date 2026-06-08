const express = require("express");
const router = express.Router();
const pool = require("../db");
const requireAdmin = require("../middlewares/requireAdmin");


// POST /api/movements
router.post("/movements", requireAdmin, async (req, res) => {
  try {
    const { product_id, type, quantity, movement_date, note } = req.body;

    // validations simples
    if (!product_id || !type || !quantity || !movement_date) {
      return res.status(400).json({ message: "product_id, type, quantity, movement_date sont requises" });
    }

    if (!["IN", "OUT"].includes(type)) {
      return res.status(400).json({ message: "type doit IN ou OUT" });
    }

    if (Number(quantity) <= 0) {
      return res.status(400).json({ message: "quantity doit être supérieur à 0" });
    }

    // On a une seule cuve: tank_id = 1
    const tank_id = 1;

    // Si OUT : vérifier stock disponible
    if (type === "OUT") {
      const [rows] = await pool.query(
        `
        SELECT
          COALESCE(SUM(CASE WHEN type='IN' THEN quantity ELSE 0 END), 0)
          - COALESCE(SUM(CASE WHEN type='OUT' THEN quantity ELSE 0 END), 0) AS stock
        FROM stock_movement
        WHERE product_id = ? AND tank_id = ?
        `,
        [product_id, tank_id]
      );

      const currentStock = Number(rows[0].stock);

      if (currentStock < Number(quantity)) {
        return res.status(400).json({
          message: "Stock Insuffisant",
          currentStock,
        });
      }
    }

    // Insérer le mouvement
    await pool.query(
      `
      INSERT INTO stock_movement (product_id, tank_id, type, quantity, movement_date, note)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [product_id, tank_id, type, quantity, movement_date, note || null]
    );

    res.status(201).json({ message: "Movement créé" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/movements (historique)
router.get("/movements", requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT sm.id, sm.type, sm.quantity, sm.movement_date, sm.note,
             p.id AS product_id, p.name AS product_name
      FROM stock_movement sm
      JOIN product p ON p.id = sm.product_id
      ORDER BY sm.movement_date DESC
      `
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/stock
router.get("/stock", requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        p.id AS product_id,
        p.name AS product_name,
        COALESCE(SUM(CASE WHEN sm.type = 'IN' THEN sm.quantity ELSE 0 END), 0)
        - COALESCE(SUM(CASE WHEN sm.type = 'OUT' THEN sm.quantity ELSE 0 END), 0) AS stock
      FROM product p
      LEFT JOIN stock_movement sm ON sm.product_id = p.id
      GROUP BY p.id, p.name
    `);

    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
