const express = require('express');
const mysql   = require('mysql2/promise');
const cors    = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) =>
  res.json({ status: 'ok', service: 'books-service', port: 3002 })
);

// ── MySQL connection — same settings as backend/db.js (Lab 3.1)
const db = mysql.createPool({
  host:     process.env.DB_HOST     || 'db',
  user:     process.env.DB_USER     || 'cloudbooks_user',
  password: process.env.DB_PASSWORD || 'cloudbooks_password',
  database: process.env.DB_NAME     || 'cloudbooks_db',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0
});

// ── GET /api/books  (moved from backend/server.js, Lab 3.1)
app.get('/api/books', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM books ORDER BY category, name');
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Books fetch error:', err.message);
    res.status(500).json({ success: false, error: 'Could not load books' });
  }
});

// ── GET /api/books/category/:category  (moved from backend/server.js, Lab 3.1)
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

// ── GET /api/books/:id  (NEW in Lab 5.1)
app.get('/api/books/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM books WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Books not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () =>
  console.log(`[books-service] Running on http://localhost:${PORT}`)
);