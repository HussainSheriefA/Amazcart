import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function Wishlist() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    try {
      const res = await api.get('/wishlist');
      setItems(res.wishlist || []);
    } catch { toast.error('Failed to load wishlist'); }
    finally { setLoading(false); }
  }, [user]);

  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  const handleToggle = (productId, isAdded) => {
    if (!isAdded) setItems(prev => prev.filter(p => p.id !== productId));
  };

  if (!user) {
    return (
      <div className="page" style={{ paddingBottom: 60 }}>
        <div className="container">
          <div className="empty-state" style={{ paddingTop: 120 }}>
            <div className="empty-icon">❤️</div>
            <h2>Your wishlist is empty</h2>
            <p>Sign in to save your favorite products</p>
            <Link to="/login" className="btn btn-primary btn-lg">Sign In</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page" style={{ paddingBottom: 60 }}>
      <div className="container">
        <div className="page-header">
          <h1>❤️ My Wishlist <span style={{ fontSize: 16, fontWeight: 500, color: 'var(--muted)', background: 'var(--bg3)', padding: '2px 12px', borderRadius: 100, marginLeft: 10 }}>{items.length} items</span></h1>
          <p>Items you've saved for later</p>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <div className="spinner spinner-dark" style={{ width: 40, height: 40, borderTopColor: 'var(--primary)', borderColor: 'rgba(0,0,0,0.1)' }} />
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🤍</div>
            <h2>No items in your wishlist</h2>
            <p>Browse products and click the heart icon to save them here</p>
            <Link to="/" className="btn btn-primary btn-lg">Browse Products</Link>
          </div>
        ) : (
          <AnimatePresence>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
              {items.map((p, i) => (
                <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <ProductCard product={p} wishlisted onWishlistToggle={handleToggle} />
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
