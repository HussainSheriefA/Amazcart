import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Cart.css';

export default function Cart() {
  const { user, updateCartCount } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const fetchCart = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    try {
      const res = await api.get('/cart');
      setCart(res.cart || []);
      setTotal(res.total || 0);
      updateCartCount(res.cartCount || 0);
    } catch { toast.error('Failed to load cart'); }
    finally { setLoading(false); }
  }, [user, updateCartCount]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const handleQtyChange = async (productId, qty) => {
    setUpdating(productId);
    try {
      const res = await api.post('/cart/update', { productId, qty });
      updateCartCount(res.cartCount);
      fetchCart();
    } catch { toast.error('Failed to update cart'); }
    finally { setUpdating(null); }
  };

  const handleRemove = async (productId) => {
    setUpdating(productId);
    try {
      const res = await api.delete(`/cart/remove/${productId}`);
      updateCartCount(res.cartCount);
      setCart(c => c.filter(i => i.productId !== productId));
      toast.success('Item removed from cart');
    } catch { toast.error('Failed to remove item'); }
    finally { setUpdating(null); }
  };

  if (!user) {
    return (
      <div className="page cart-page">
        <div className="container">
          <div className="empty-state" style={{ paddingTop: 120 }}>
            <div className="empty-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Sign in to view and manage your cart</p>
            <Link to="/login" className="btn btn-primary btn-lg">Sign In</Link>
          </div>
        </div>
      </div>
    );
  }

  const totalINR = Math.round(total * 83);
  const savings = cart.reduce((s, i) => s + ((i.product?.originalPrice - i.product?.price) * i.qty * 83), 0);
  const delivery = totalINR > 499 * 83 ? 0 : 40;

  return (
    <div className="page cart-page">
      <div className="container">
        <div className="page-header">
          <h1>🛒 Shopping Cart <span className="cart-badge-count">{cart.length} item{cart.length !== 1 ? 's' : ''}</span></h1>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <div className="spinner spinner-dark" style={{ width: 40, height: 40 }} />
          </div>
        ) : cart.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Add products to your cart to get started</p>
            <Link to="/" className="btn btn-primary btn-lg">Continue Shopping</Link>
          </div>
        ) : (
          <div className="cart-layout">
            {/* Cart Items */}
            <div className="cart-items">
              <AnimatePresence>
                {cart.map(item => (
                  <motion.div key={item.productId} className="cart-item" layout
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <Link to={`/product/${item.productId}`} className="ci-img-link">
                      <img src={item.product?.image} alt={item.product?.name} className="ci-img"
                        onError={e => e.target.src='https://via.placeholder.com/100x100?text=P'} />
                    </Link>
                    <div className="ci-body">
                      <div className="ci-brand">{item.product?.brand}</div>
                      <Link to={`/product/${item.productId}`}>
                        <h3 className="ci-name">{item.product?.name}</h3>
                      </Link>
                      <div className="ci-meta">
                        <span className="badge badge-green">In Stock</span>
                        <span className="ci-delivery">✅ Free Delivery</span>
                      </div>
                      <div className="ci-bottom">
                        <div className="ci-price-block">
                          <span className="ci-price">₹{Math.round(item.product?.price * 83 * item.qty).toLocaleString('en-IN')}</span>
                          <span className="ci-unit">₹{Math.round(item.product?.price * 83).toLocaleString('en-IN')} each</span>
                        </div>
                        <div className="ci-actions">
                          <div className="qty-control">
                            <button className="qty-btn" onClick={() => handleQtyChange(item.productId, item.qty - 1)} disabled={updating === item.productId}>−</button>
                            <span className="qty-val">{updating === item.productId ? '…' : item.qty}</span>
                            <button className="qty-btn" onClick={() => handleQtyChange(item.productId, item.qty + 1)} disabled={updating === item.productId}>+</button>
                          </div>
                          <button className="ci-remove" onClick={() => handleRemove(item.productId)} disabled={updating === item.productId}>🗑️ Remove</button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Summary */}
            <div className="cart-summary">
              <div className="cs-card">
                <h3 className="cs-title">Order Summary</h3>
                <div className="cs-rows">
                  <div className="cs-row"><span>Subtotal ({cart.reduce((s,i) => s+i.qty, 0)} items)</span><span>₹{totalINR.toLocaleString('en-IN')}</span></div>
                  {savings > 0 && <div className="cs-row savings"><span>You Save</span><span>−₹{Math.round(savings).toLocaleString('en-IN')}</span></div>}
                  <div className="cs-row"><span>Delivery</span><span className={delivery === 0 ? 'free-delivery' : ''}>{delivery === 0 ? 'FREE' : `₹${delivery}`}</span></div>
                  {delivery > 0 && <p className="cs-free-hint">Add ₹{Math.round((499 * 83) - totalINR).toLocaleString('en-IN')} more for free delivery</p>}
                </div>
                <div className="cs-total">
                  <span>Total Amount</span>
                  <span>₹{(totalINR + delivery).toLocaleString('en-IN')}</span>
                </div>
                {savings > 0 && <div className="cs-savings-badge">🎉 You'll save ₹{Math.round(savings).toLocaleString('en-IN')} on this order!</div>}
                <button className="btn btn-primary btn-full btn-lg cs-checkout-btn" onClick={() => navigate('/checkout')}>
                  Proceed to Checkout →
                </button>
                <Link to="/" className="btn btn-ghost btn-full" style={{ marginTop: 8 }}>← Continue Shopping</Link>
              </div>

              {/* Safe Checkout */}
              <div className="cs-secure">
                <div className="secure-icons">
                  {['🔒 SSL Secure', '💳 Safe Payment', '↩️ Easy Returns'].map(s => (
                    <span key={s} className="secure-chip">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
