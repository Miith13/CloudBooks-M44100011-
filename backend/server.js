const express = require('express');
const cors    = require('cors');
const db      = require('./db');

const app  = express();
const PORT = process.env.PORT || 3000;
const authRoutes = require('./auth');

// ════════════════════════════════════════════════════
// 🟢 USER SERVICE ZONE  →  services/user-service/
//    Deps: express · mysql2 · bcrypt · cors
//    DB:   MySQL  (users table)
//    EXISTS today (in auth.js):  POST /register · POST /login
//    NEW in Lab 5.1:             GET /api/users/:id
// ════════════════════════════════════════════════════

// ════════════════════════════════════════════════════
// 🔵 MENU SERVICE ZONE  →  services/books-service/
//    Deps: express · mysql2 · cors
//    DB:   MySQL  (books table)
//    EXISTS today (in server.js): GET /api/books · GET /api/books/category/:category
//    NEW in Lab 5.1:              GET /api/books/:id
// ════════════════════════════════════════════════════

// ════════════════════════════════════════════════════
// 🟣 ORDER SERVICE ZONE  →  services/borrow-service/
//    Deps: express · mongodb · redis · cors
//    DB:   MongoDB (borrow) + Redis (cart)
//    EXISTS today: nothing — Lab 4.2 used redis-cli and mongosh only
//    NEW in Lab 5.1: cart routes + order routes (all written fresh)
// ════════════════════════════════════════════════════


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