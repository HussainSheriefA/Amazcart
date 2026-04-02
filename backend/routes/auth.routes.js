const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const SECRET = process.env.JWT_SECRET || 'amazcart_secret';

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
}

// Seed demo user on startup
const demoUser = {
  id: 'user_demo',
  name: 'Demo User',
  email: 'demo@amazcart.com',
  password: bcrypt.hashSync('demo1234', 10),
  role: 'user',
  plan: 'pro',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=demo',
  cart: [],
  wishlist: [],
};

setTimeout(() => {
  const users = require('../server').locals?.users;
}, 100);

let _users = null;
function getUsers(req) {
  if (!_users) _users = req.app.locals.users;
  if (_users.length === 0) _users.push({ ...demoUser });
  return _users;
}

router.post('/register', async (req, res) => {
  const users = getUsers(req);
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });
  if (users.find(u => u.email === email)) return res.status(400).json({ message: 'Email already registered' });
  const hashed = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), name, email, password: hashed, role: 'user', plan: 'free', avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`, cart: [], wishlist: [] };
  users.push(user);
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: '7d' });
  const { password: _, ...userSafe } = user;
  res.json({ token, user: userSafe });
});

router.post('/login', async (req, res) => {
  const users = getUsers(req);
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ message: 'Invalid email or password' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ message: 'Invalid email or password' });
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: '7d' });
  const { password: _, ...userSafe } = user;
  res.json({ token, user: { ...userSafe, cart: req.app.locals.carts[user.id] || [] } });
});

router.get('/me', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, SECRET);
    const users = getUsers(req);
    const user = users.find(u => u.id === decoded.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { password: _, ...userSafe } = user;
    const cart = req.app.locals.carts[user.id] || [];
    res.json({ user: { ...userSafe, cart } });
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
});

module.exports = router;
module.exports.authMiddleware = authMiddleware;
module.exports.getUsers = getUsers;
