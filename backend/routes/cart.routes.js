const router = require('express').Router();
const { authMiddleware } = require('./auth.routes');
const products = require('../data/products.json');

router.use(authMiddleware);

function getCart(req) {
  const carts = req.app.locals.carts;
  if (!carts[req.user.id]) carts[req.user.id] = [];
  return carts[req.user.id];
}

router.get('/', (req, res) => {
  const cart = getCart(req);
  const enriched = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return { ...item, product };
  }).filter(i => i.product);
  const total = enriched.reduce((s, i) => s + i.product.price * i.qty, 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  res.json({ cart: enriched, total, cartCount });
});

router.post('/add', (req, res) => {
  const { productId, qty = 1 } = req.body;
  const cart = getCart(req);
  const existing = cart.find(i => i.productId === productId);
  if (existing) existing.qty += qty;
  else cart.push({ productId, qty });
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  res.json({ message: 'Added to cart', cartCount });
});

router.post('/update', (req, res) => {
  const { productId, qty } = req.body;
  const cart = getCart(req);
  if (qty <= 0) {
    req.app.locals.carts[req.user.id] = cart.filter(i => i.productId !== productId);
  } else {
    const item = cart.find(i => i.productId === productId);
    if (item) item.qty = qty;
  }
  const updatedCart = getCart(req);
  const cartCount = updatedCart.reduce((s, i) => s + i.qty, 0);
  res.json({ message: 'Cart updated', cartCount });
});

router.delete('/remove/:productId', (req, res) => {
  const cart = getCart(req);
  req.app.locals.carts[req.user.id] = cart.filter(i => i.productId !== req.params.productId);
  const updatedCart = getCart(req);
  const cartCount = updatedCart.reduce((s, i) => s + i.qty, 0);
  res.json({ message: 'Removed from cart', cartCount });
});

router.delete('/clear', (req, res) => {
  req.app.locals.carts[req.user.id] = [];
  res.json({ message: 'Cart cleared' });
});

module.exports = router;
