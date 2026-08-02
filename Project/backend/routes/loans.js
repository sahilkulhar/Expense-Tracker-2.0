const express = require('express');
const router = express.Router();
const pool = require('../db');

// Create loan
router.post('/', async (req, res) => {
  // body contains: user_id, counterparty_name, direction, principal, is_interest, interest_rate, interest_type, issued_date, tenure_months
  const {
    user_id, counterparty_name, direction, principal, is_interest = false,
    interest_rate = 0, interest_type = 'simple', issued_date, tenure_months = null, notes
  } = req.body;
  if (!user_id || !counterparty_name || !direction || principal == null || !issued_date) {
    return res.status(400).json({ error: 'missing fields' });
  }
  const conn = await pool.getConnection();
  try {
    const outstanding_amount = Math.abs(principal); // initially same as principal
    const [r] = await conn.query(`INSERT INTO loans 
      (user_id,counterparty_name,direction,principal,is_interest,interest_rate,interest_type,issued_date,tenure_months,outstanding_amount,notes)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [user_id, counterparty_name, direction, principal, is_interest ? 1 : 0, interest_rate, interest_type, issued_date, tenure_months, outstanding_amount, notes]
    );
    res.json({ success: true, loanId: r.insertId });
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'server error' });
  } finally { conn.release(); }
});

// List loans for a user
router.get('/user/:userId', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT * FROM loans WHERE user_id = ? ORDER BY issued_date DESC', [req.params.userId]);
    res.json(rows);
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'server error' });
  } finally { conn.release(); }
});

// Add repayment/receive money for a loan
router.post('/:loanId/payments', async (req, res) => {
  const { loanId } = req.params;
  const { payment_date, amount, direction, notes } = req.body; // direction: 'repayment' (user pays back) or 'received' (user receives payment)
  if (!payment_date || amount == null || !direction) return res.status(400).json({ error: 'missing fields' });
  const conn = await pool.getConnection();
  try {
    // Insert payment
    await conn.query('INSERT INTO loan_payments (loan_id, payment_date, amount, direction, notes) VALUES (?,?,?,?,?)',
      [loanId, payment_date, amount, direction, notes]);
    // Update outstanding_amount on loan
    const [loanRows] = await conn.query('SELECT outstanding_amount FROM loans WHERE id = ?', [loanId]);
    if (!loanRows.length) return res.status(404).json({ error: 'loan not found' });
    let outstanding = Number(loanRows[0].outstanding_amount);
    // If user gave loan originally (direction 'to'): outstanding reduces when they receive money
    // If user took loan (direction 'from'): outstanding reduces when they repay
    // We'll treat any payment as reducing outstanding; make sign adjustments at business logic layer if needed.
    outstanding = outstanding - Number(amount);
    if (outstanding < 0) outstanding = 0;
    await conn.query('UPDATE loans SET outstanding_amount = ? WHERE id = ?', [outstanding, loanId]);
    res.json({ success: true, outstanding_amount: outstanding });
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'server error' });
  } finally { conn.release(); }
});

module.exports = router;