const router = require('express').Router();
const { authMiddleware } = require('./auth.routes');
const products = require('../data/products.json');

router.use(authMiddleware);

function getWishlist(req) {
  const wishlists = req.app.locals.wishlists;
  if (!wishlists[req.user.id]) wishlists[req.user.id] = [];
  return wishlists[req.user.id];
}

router.get('/', (req, res) => {
  const wishlist = getWishlist(req);
  const items = wishlist.map(id => products.find(p => p.id === id)).filter(Boolean);
  res.json({ wishlist: items });
});

router.post('/toggle', (req, res) => {
  const { productId } = req.body;
  const wishlist = getWishlist(req);
  const idx = wishlist.indexOf(productId);
  let action;
  if (idx === -1) { wishlist.push(productId); action = 'added'; }
  else { wishlist.splice(idx, 1); action = 'removed'; }
  res.json({ action, wishlistCount: wishlist.length });
});

module.exports = router;
