// backend/routes/expenses.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

// Create expense (expects category_id and payment_mode_id; if you want to accept codes/labels, resolve first)
router.post('/', async (req, res) => {
  const { user_id, expense_date, amount, category_id = null, payment_mode_id = null, notes } = req.body;
  if (!user_id || !expense_date || amount == null) return res.status(400).json({ error: 'missing required fields' });
  const conn = await pool.getConnection();
  try {
    const [r] = await conn.query(
      `INSERT INTO expenses (user_id, expense_date, amount, category_id, payment_mode_id, notes)
        VALUES (?,?,?,?,?,?)`,
      [user_id, expense_date, amount, category_id, payment_mode_id, notes]
    );
    res.json({ success: true, expenseId: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  } finally { conn.release(); }
});

// Get expenses for user (with optional date range)
router.get('/user/:userId', async (req, res) => {
  const { userId } = req.params;
  const { from, to } = req.query;
  const conn = await pool.getConnection();
  try {
    let sql = `SELECT e.*, c.code AS category_code, c.label AS category_label,
                      p.code AS payment_mode_code, p.label AS payment_mode_label
               FROM expenses e
               LEFT JOIN categories c ON e.category_id = c.id
               LEFT JOIN payment_modes p ON e.payment_mode_id = p.id
               WHERE e.user_id = ?`;
    const params = [userId];
    if (from) { sql += ' AND expense_date >= ?'; params.push(from); }
    if (to) { sql += ' AND expense_date <= ?'; params.push(to); }
    sql += ' ORDER BY expense_date DESC';
    const [rows] = await conn.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  } finally { conn.release(); }
});

// Edit
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { expense_date, amount, category_id, payment_mode_id, notes } = req.body;
  const conn = await pool.getConnection();
  try {
    await conn.query(
      'UPDATE expenses SET expense_date=?, amount=?, category_id=?, payment_mode_id=?, notes=? WHERE id=?',
      [expense_date, amount, category_id, payment_mode_id, notes, id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  } finally { conn.release(); }
});

// Delete
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const conn = await pool.getConnection();
  try {
    await conn.query('DELETE FROM expenses WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  } finally { conn.release(); }
});

module.exports = router;