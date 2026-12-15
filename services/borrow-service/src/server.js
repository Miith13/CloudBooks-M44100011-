const express = require('express');
const { MongoClient } = require('mongodb');
const redis   = require('redis');
const cors    = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const CART_TTL = 3600;   // seconds — carts expire after 1 hour (Lab 4.2: SET ... EX)

app.get('/health', (req, res) =>
  res.json({ status: 'ok', service: 'borrow-service', port: 3003 })
);

// ── MongoDB connection (database name matches Lab 4.2: cloudbooks_db)
const MONGO_URL = process.env.MONGO_URL || 'mongodb://mongo:27017';
const mongoClient = new MongoClient(MONGO_URL);
let borrowDb;
mongoClient.connect()
  .then(() => {
    borrowDb = mongoClient.db('cloudbooks_db');
    console.log('[borrow-service] MongoDB connected');
  })
  .catch(err => console.error('[borrow-service] MongoDB error:', err.message));

// ── Redis connection
const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
const redisClient = redis.createClient({ url: REDIS_URL });
redisClient.on('error', err => console.error('[borrow-service] Redis error:', err.message));
redisClient.connect()
  .then(() => console.log('[borrow-service] Redis connected'))
  .catch(err => console.error('[borrow-service] Redis connect failed:', err.message));

// ── Helpers
const cartKey   = (userId) => `cart:user${userId}`;            // e.g. cart:user1 (Lab 4.2)


// ── GET /api/cart/:userId  — read the cart from Redis
app.get('/api/cart/:userId', async (req, res) => {
  try {
    const raw = await redisClient.get(cartKey(req.params.userId));
    res.json(raw ? JSON.parse(raw) : { books: []});
  } catch (err) {
    console.error('Cart read error:', err.message);
    res.status(500).json({ error: 'Could not read cart' });
  }
});

// ── POST /api/cart/:userId/books  — add a book   body: { name}
app.post('/api/cart/:userId/books', async (req, res) => {
  const { name} = req.body;
  if (!name) {
    return res.status(400).json({ error: 'name  required' });
  }

  try {
    const key  = cartKey(req.params.userId);
    const raw  = await redisClient.get(key);
    const cart = raw ? JSON.parse(raw) : { books: []};

    const existing = cart.books.find(i => i.name === name);


    await redisClient.set(key, JSON.stringify(cart), { EX: CART_TTL });
    res.status(201).json(cart);
  } catch (err) {
    console.error('Cart write error:', err.message);
    res.status(500).json({ error: 'Could not update cart' });
  }
});

// ── POST /api/borrow  — checkout   body: { userId, books? }  (books default to the cart)
app.post('/api/borrow', async (req, res) => {
  const userId = Number(req.body.userId);
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }
  if (!borrowDb) {
    return res.status(503).json({ error: 'Borrow database not ready' });
  }

  try {
    let books = req.body.books;
    if (!books) {
      const raw = await redisClient.get(cartKey(userId));
      books = raw ? JSON.parse(raw).books : [];
    }
    if (!books.length) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    const now   = new Date();
    const borrow = {
      userId,
      books,
      status:        'pending',
      placedAt:      now,
      statusHistory: [{ status: 'pending', at: now }]
    };
    const result = await borrowDb.collection('borrow').insertOne(borrow);

    // Checkout: the cart (temporary, Redis) becomes an borrow (permanent, MongoDB)
    await redisClient.del(cartKey(userId));

    res.status(201).json({
      message: 'Borrow placed',
      borrowId: result.insertedId,
    });
  } catch (err) {
    console.error('Borrow create error:', err.message);
    res.status(500).json({ error: 'Could not place borrow' });
  }
});

// ── GET /api/borrow/user/:userId  — borrow history from MongoDB
app.get('/api/borrow/user/:userId', async (req, res) => {
  if (!borrowDb) {
    return res.status(503).json({ error: 'Borrow database not ready' });
  }
  try {
    const borrow = await borrowDb.collection('borrow')
      .find({ userId: Number(req.params.userId) })
      .sort({ placedAt: -1 })
      .toArray();
    res.json(borrow);
  } catch (err) {
    console.error('Borrow history error:', err.message);
    res.status(500).json({ error: 'Could not load borrow' });
  }
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () =>
  console.log(`[borrow-service] Running on http://localhost:${PORT}`)
);