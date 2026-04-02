const router = require('express').Router();
const { authMiddleware } = require('./auth.routes');
const { v4: uuidv4 } = require('uuid');
const products = require('../data/products.json');

router.use(authMiddleware);

function getOrders(req) {
  const orders = req.app.locals.orders;
  if (!orders[req.user.id]) orders[req.user.id] = [];
  return orders[req.user.id];
}

router.get('/', (req, res) => {
  const orders = getOrders(req);
  res.json({ orders: orders.reverse() });
});

router.post('/place', (req, res) => {
  const { address, paymentMethod } = req.body;
  const carts = req.app.locals.carts;
  const cart = carts[req.user.id] || [];
  if (cart.length === 0) return res.status(400).json({ message: 'Cart is empty' });

  const items = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return { productId: item.productId, qty: item.qty, price: product?.price || 0, name: product?.name, image: product?.image };
  });
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  const order = {
    id: 'ORD-' + uuidv4().slice(0, 8).toUpperCase(),
    items,
    total,
    address,
    paymentMethod,
    status: 'confirmed',
    placedAt: new Date().toISOString(),
    estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
  };
  getOrders(req).push(order);
  carts[req.user.id] = []; // clear cart
  res.json({ order, message: 'Order placed successfully!' });
});

module.exports = router;
