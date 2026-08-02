const express = require('express');
const router = express.Router();
const pool = require('../db');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

// Register
router.post('/register', async (req, res) => {
  const { username, password, email, phone, nominee_phone, security_answers } = req.body;
  // security_answers: array of { question, answer } (user must answer at least 2)
  if (!username || !password || !email || !phone || !Array.isArray(security_answers) || security_answers.length < 2) {
    return res.status(400).json({ error: 'Missing required fields or too few security answers (min 2).' });
  }
  const conn = await pool.getConnection();
  try {
    const pwHash = await bcrypt.hash(password, SALT_ROUNDS);
    const [result] = await conn.query('INSERT INTO users (username, password_hash, email, phone, nominee_phone) VALUES (?,?,?,?,?)',
      [username, pwHash, email, phone, nominee_phone || null]);
    const userId = result.insertId;
    for (const sa of security_answers) {
      const ah = await bcrypt.hash(sa.answer, SALT_ROUNDS);
      await conn.query('INSERT INTO user_security_answers (user_id, question, answer_hash) VALUES (?,?,?)',
        [userId, sa.question, ah]);
    }
    await conn.query('INSERT INTO auth_logs (user_id, action) VALUES (?,?)', [userId, 'register']);
    res.json({ success: true, userId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'username or email already exists' });
    console.error(err);
    res.status(500).json({ error: 'server error' });
  } finally {
    conn.release();
  }
});

// Login (username + password)
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT id, password_hash FROM users WHERE username = ?', [username]);
    if (!rows.length) {
      return res.status(401).json({ error: 'invalid credentials' });
    }
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      await conn.query('INSERT INTO auth_logs (user_id, action) VALUES (?,?)', [user.id, 'login_failed']);
      return res.status(401).json({ error: 'invalid credentials' });
    }
    await conn.query('INSERT INTO auth_logs (user_id, action) VALUES (?,?)', [user.id, 'login_success']);
    // For minimal setup we return a basic user object (no JWT). In production use JWT or sessions.
    res.json({ success: true, userId: user.id, username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  } finally {
    conn.release();
  }
});

// Forgot username: provide email + phone -> return username
router.post('/forgot-username', async (req, res) => {
  const { email, phone } = req.body;
  if (!email || !phone) return res.status(400).json({ error: 'email and phone required' });
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query('SELECT username FROM users WHERE email = ? AND phone = ?', [email, phone]);
    if (!rows.length) return res.status(404).json({ error: 'no user matches that email + phone' });
    res.json({ username: rows[0].username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  } finally {
    conn.release();
  }
});

// Forgot password: user chooses two questions (server verifies those answers)
router.post('/verify-security-answers', async (req, res) => {
  // req.body: { username, answers: [ { question, answer }, { question, answer } ] }
  const { username, answers } = req.body;
  if (!username || !Array.isArray(answers) || answers.length < 2) {
    return res.status(400).json({ error: 'username and at least two answers required' });
  }
  const conn = await pool.getConnection();
  try {
    const [userRows] = await conn.query('SELECT id FROM users WHERE username = ?', [username]);
    if (!userRows.length) return res.status(404).json({ error: 'user not found' });
    const userId = userRows[0].id;
    // Fetch matching questions for user
    const [dbAnswers] = await conn.query('SELECT question, answer_hash FROM user_security_answers WHERE user_id = ?', [userId]);
    let correctCount = 0;
    for (const a of answers) {
      const found = dbAnswers.find(d => d.question === a.question);
      if (!found) continue;
      const ok = await bcrypt.compare(a.answer, found.answer_hash);
      if (ok) correctCount++;
    }
    if (correctCount >= 2) {
      // Allow password reset: for minimal flow we return a token (in production issue a time-limited token)
      const token = `reset-token-${Date.now()}-${userId}`;
      await conn.query('INSERT INTO auth_logs (user_id, action) VALUES (?,?)', [userId, 'forgot_password_attempt']);
      return res.json({ success: true, resetToken: token });
    }
    res.status(401).json({ error: 'security answers incorrect' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  } finally {
    conn.release();
  }
});

// Set new password using reset token (minimal demo)
router.post('/reset-password', async (req, res) => {
  const { username, newPassword, resetToken } = req.body;
  if (!username || !newPassword || !resetToken) return res.status(400).json({ error: 'missing fields' });
  // Minimal: validate token structure and user id; in production use signed JWT token or DB stored token
  const conn = await pool.getConnection();
  try {
    const [userRows] = await conn.query('SELECT id FROM users WHERE username = ?', [username]);
    if (!userRows.length) return res.status(404).json({ error: 'user not found' });
    const userId = userRows[0].id;
    // naive token check
    if (!resetToken.includes(String(userId))) return res.status(401).json({ error: 'invalid token' });
    const hash = await bcrypt.hash(newPassword, 10);
    await conn.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, userId]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  } finally {
    conn.release();
  }
});

module.exports = router;