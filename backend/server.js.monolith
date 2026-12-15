const express = require('express');
const cors    = require('cors');
const db      = require('./db');

const app  = express();
const PORT = process.env.PORT || 3000;
const authRoutes = require('./auth');

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use(express.static('public'));        // Serve HTML/CSS from /public

// ── HEALTH CHECK ───────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'cloudbooks-backend' });
});

// ── GET ALL MENU ITEMS ──────────────────────────────
app.get('/api/books', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM books ORDER BY category, name');
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Books fetch error:', err.message);
    res.status(500).json({ success: false, error: 'Could not load books table' });
  }
});

// ── GET BOOKS BY CATEGORY ───────────────────────────
app.get('/api/books/category/:category', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM books WHERE category = ? ORDER BY name',
      [req.params.category]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => console.log(`CloudBooks backend running on port ${PORT}`));