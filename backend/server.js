require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// ── In-memory stores (replaces DB for demo) ──
const users = [];
const sessions = {}; // sessionId -> fatigueData
const carts = {};    // userId -> [{productId, qty}]
const wishlists = {}; // userId -> [productId]
const orders = {};   // userId -> [order]

app.locals.users = users;
app.locals.sessions = sessions;
app.locals.carts = carts;
app.locals.wishlists = wishlists;
app.locals.orders = orders;

// ── Routes ──
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/products', require('./routes/product.routes'));
app.use('/api/cart', require('./routes/cart.routes'));
app.use('/api/wishlist', require('./routes/wishlist.routes'));
app.use('/api/orders', require('./routes/order.routes'));
app.use('/api/ai', require('./routes/ai.routes'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 AmazCart API running on http://localhost:${PORT}`));
