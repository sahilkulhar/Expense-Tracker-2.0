// backend/routes/lookups.js
// Provides CRUD for categories and payment_modes and suggestion endpoints for free-text fields.

const express = require('express');
const router = express.Router();
const pool = require('../db');

/* Categories */
// GET all categories
router.get('/categories', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT * FROM categories ORDER BY label');
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'server error' }); } finally { conn.release(); }
});

// POST add category (body: { code, label })
router.post('/categories', async (req, res) => {
  const { code, label } = req.body;
  if (!code || !label) return res.status(400).json({ error: 'code and label required' });
  const conn = await pool.getConnection();
  try {
    const [r] = await conn.query('INSERT INTO categories (code,label) VALUES (?,?)', [code, label]);
    res.json({ success: true, id: r.insertId });
  } catch (err) { console.error(err); res.status(500).json({ error: 'server error' }); } finally { conn.release(); }
});

/* Payment modes */
// GET all payment modes
router.get('/payment-modes', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT * FROM payment_modes ORDER BY label');
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'server error' }); } finally { conn.release(); }
});

// POST add payment mode (body: { code, label })
router.post('/payment-modes', async (req, res) => {
  const { code, label } = req.body;
  if (!code || !label) return res.status(400).json({ error: 'code and label required' });
  const conn = await pool.getConnection();
  try {
    const [r] = await conn.query('INSERT INTO payment_modes (code,label) VALUES (?,?)', [code, label]);
    res.json({ success: true, id: r.insertId });
  } catch (err) { console.error(err); res.status(500).json({ error: 'server error' }); } finally { conn.release(); }
});

/* Suggestions for free-text fields */
// GET /api/lookups/suggestions?userId=1&field=counterparty_name
router.get('/suggestions', async (req, res) => {
  const { userId, field } = req.query;
  if (!userId || !field) return res.status(400).json({ error: 'userId and field are required' });
  const conn = await pool.getConnection();
  try {
    let rows = [];
    if (field === 'counterparty_name') {
      [rows] = await conn.query('SELECT DISTINCT counterparty_name AS value FROM loans WHERE user_id = ? AND counterparty_name IS NOT NULL ORDER BY counterparty_name LIMIT 100', [userId]);
    } else if (field === 'notes') {
      [rows] = await conn.query('SELECT DISTINCT notes AS value FROM expenses WHERE user_id = ? AND notes IS NOT NULL ORDER BY notes LIMIT 100', [userId]);
    } else {
      return res.status(400).json({ error: 'unknown field' });
    }
    res.json(rows.map(r => r.value));
  } catch (err) { console.error(err); res.status(500).json({ error: 'server error' }); } finally { conn.release(); }
});

module.exports = router;