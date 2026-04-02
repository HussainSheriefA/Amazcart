import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useAI } from '../context/AIContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './ProductCard.css';

const BADGE_COLORS = {
  'Best Seller': 'badge-orange', 'New Arrival': 'badge-blue',
  'Deal of the Day': 'badge-red', 'Top Rated': 'badge-green',
  'Limited Stock': 'badge-red', 'Popular': 'badge-purple',
  'Deal': 'badge-orange', 'Eco Choice': 'badge-green',
  'New': 'badge-blue', 'Smart Home': 'badge-purple',
  'Customer Favorite': 'badge-green', 'Top Pick': 'badge-orange',
  'Budget Pick': 'badge-blue', "Editor's Choice": 'badge-purple',
};

function StarRating({ rating, reviews }) {
  return (
    <div className="stars">
      {[1,2,3,4,5].map(i => (
        <span key={i} className={`star ${i <= Math.round(rating) ? 'on' : ''}`}>★</span>
      ))}
      <span className="star-count">{rating} ({(reviews||0).toLocaleString()})</span>
    </div>
  );
}

export default function ProductCard({ product, wishlisted = false, onWishlistToggle, aiHighlight = false, rank = null }) {
  const { user, updateCartCount } = useAuth();
  const { track } = useAI();
  const [adding, setAdding] = useState(false);
  const [wished, setWished] = useState(wishlisted);
  const [wishLoading, setWishLoading] = useState(false);

  const discount = Math.round((1 - product.price / product.originalPrice) * 100);
  const priceINR = Math.round(product.price * 83);
  const origINR = Math.round(product.originalPrice * 83);

  const handleAddToCart = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { toast.error('Please sign in to add to cart'); return; }
    if (adding) return;
    setAdding(true);
    track('add_remove_cart', { productId: product.id });
    try {
      const res = await api.post('/cart/add', { productId: product.id, qty: 1 });
      updateCartCount(res.cartCount);
      toast.success(`Added to cart!`, { icon: '🛒', style: { borderLeft: '4px solid #FF9100' } });
    } catch (err) {
      toast.error(err.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { toast.error('Please sign in to use wishlist'); return; }
    setWishLoading(true);
    try {
      const res = await api.post('/wishlist/toggle', { productId: product.id });
      const newWished = res.action === 'added';
      setWished(newWished);
      onWishlistToggle?.(product.id, newWished);
      toast(newWished ? '❤️ Added to wishlist!' : 'Removed from wishlist', {
        style: { borderLeft: `4px solid ${newWished ? '#dc2626' : '#9ca3af'}` }
      });
    } catch {
      toast.error('Failed to update wishlist');
    } finally {
      setWishLoading(false);
    }
  };

  return (
    <div className={`pcard ${aiHighlight ? 'pcard-ai-highlight' : ''}`}>
      {rank && <div className="pcard-rank"><span>🧠</span> AI #{rank}</div>}

      <Link to={`/product/${product.id}`} className="pcard-img-link" onClick={() => track('product_view', { productId: product.id })}>
        <div className="pcard-img-box">
          <img src={product.image} alt={product.name} onError={e => e.target.src='https://via.placeholder.com/300x200?text=Product'} />
          {discount > 0 && <span className="pcard-disc-badge">-{discount}%</span>}
          {product.badge && !rank && (
            <span className={`pcard-badge badge ${BADGE_COLORS[product.badge] || 'badge-orange'}`}>{product.badge}</span>
          )}
        </div>
      </Link>

      <motion.button className={`wish-btn ${wished ? 'on' : ''}`} onClick={handleWishlist} disabled={wishLoading}
        whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.85 }} title={wished ? 'Remove from wishlist' : 'Add to wishlist'}>
        <motion.span animate={{ scale: wished ? [1,1.4,1] : 1 }} transition={{ duration: 0.3 }}>
          {wished ? '❤️' : '🤍'}
        </motion.span>
      </motion.button>

      <div className="pcard-body">
        <div className="pcard-brand">{product.brand}</div>
        <Link to={`/product/${product.id}`}>
          <h3 className="pcard-name">{product.name}</h3>
        </Link>
        <StarRating rating={product.rating} reviews={product.reviews} />

        {aiHighlight && product.aiRecommendScore && (
          <div className="pcard-ai-bar">
            <span className="ai-bar-label">🧠 AI Score</span>
            <div className="ai-bar-track">
              <motion.div className="ai-bar-fill" initial={{ width: 0 }} animate={{ width: `${product.aiRecommendScore}%` }} transition={{ duration: 0.8, delay: 0.2 }} />
            </div>
            <span className="ai-bar-val">{product.aiRecommendScore}</span>
          </div>
        )}

        <div className="pcard-price-row">
          <span className="pcard-rupee">₹</span>
          <span className="pcard-price">{priceINR.toLocaleString('en-IN')}</span>
          <span className="pcard-orig">₹{origINR.toLocaleString('en-IN')}</span>
          {discount > 0 && <span className="pcard-save">({discount}% off)</span>}
        </div>

        {product.stock <= 20 && <p className="pcard-stock-warn">⚡ Only {product.stock} left in stock!</p>}
        <p className="pcard-delivery">✅ FREE Delivery by tomorrow</p>

        <motion.button className={`btn btn-primary btn-full pcard-add-btn ${adding ? 'adding' : ''}`}
          onClick={handleAddToCart} disabled={adding} whileTap={{ scale: 0.97 }}>
          {adding ? (<><div className="spinner" /><span>Adding...</span></>) : (<><span>🛒</span><span>Add to Cart</span></>)}
        </motion.button>

        <Link to={`/product/${product.id}`} className="pcard-view-btn">View Details →</Link>
      </div>
    </div>
  );
}
