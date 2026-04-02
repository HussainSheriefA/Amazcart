import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useAI } from '../context/AIContext';
import ProductCard from '../components/ProductCard';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './ProductDetail.css';

function StarRating({ rating, reviews, large }) {
  return (
    <div className="stars" style={large ? { fontSize: 18, gap: 4 } : {}}>
      {[1,2,3,4,5].map(i => (
        <span key={i} className={`star ${i <= Math.round(rating) ? 'on' : ''}`} style={large ? { fontSize: 20 } : {}}>★</span>
      ))}
      <span className="star-count" style={large ? { fontSize: 14 } : {}}>{rating} ({(reviews||0).toLocaleString()} reviews)</span>
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { user, updateCartCount } = useAuth();
  const { track } = useAI();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [wished, setWished] = useState(false);
  const [wishLoading, setWishLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [imgLoaded, setImgLoaded] = useState(false);

  const fetchProduct = useCallback(async () => {
    setLoading(true);
    setImgLoaded(false);
    try {
      const res = await api.get(`/products/${id}`);
      setProduct(res.product);
      setRelated(res.related || []);
      track('product_view', { productId: id, productName: res.product?.name });
    } catch {
      toast.error('Product not found');
      navigate('/');
    } finally { setLoading(false); }
  }, [id, track, navigate]);

  useEffect(() => { fetchProduct(); window.scrollTo(0, 0); }, [fetchProduct]);

  const handleAddToCart = async () => {
    if (!user) { toast.error('Please sign in to add to cart'); navigate('/login'); return; }
    setAdding(true);
    track('add_remove_cart', { productId: id });
    try {
      const res = await api.post('/cart/add', { productId: id, qty });
      updateCartCount(res.cartCount);
      toast.success(`Added ${qty} item(s) to cart!`, { icon: '🛒', style: { borderLeft: '4px solid #FF9100' } });
    } catch (err) {
      toast.error(err.message || 'Failed to add to cart');
    } finally { setAdding(false); }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/checkout');
  };

  const handleWishlist = async () => {
    if (!user) { toast.error('Please sign in to use wishlist'); return; }
    setWishLoading(true);
    try {
      const res = await api.post('/wishlist/toggle', { productId: id });
      const newWished = res.action === 'added';
      setWished(newWished);
      toast(newWished ? '❤️ Added to wishlist!' : 'Removed from wishlist');
    } catch { toast.error('Failed to update wishlist'); }
    finally { setWishLoading(false); }
  };

  if (loading) {
    return (
      <div className="page pd-page">
        <div className="container">
          <div className="pd-skeleton">
            <div className="skeleton" style={{ height: 400, borderRadius: 16 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
              <div className="skeleton" style={{ height: 20, width: '60%' }} />
              <div className="skeleton" style={{ height: 32, width: '85%' }} />
              <div className="skeleton" style={{ height: 20, width: '40%' }} />
              <div className="skeleton" style={{ height: 48, width: '50%', marginTop: 16 }} />
              <div className="skeleton" style={{ height: 52 }} />
              <div className="skeleton" style={{ height: 52 }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const discount = Math.round((1 - product.price / product.originalPrice) * 100);
  const priceINR = Math.round(product.price * 83);
  const origINR = Math.round(product.originalPrice * 83);

  return (
    <div className="page pd-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="pd-breadcrumb">
          <Link to="/">Home</Link> › <Link to={`/?category=${product.category}`}>{product.category}</Link> › <span>{product.name.slice(0, 40)}…</span>
        </div>

        {/* Main block */}
        <div className="pd-main">
          {/* Image */}
          <div className="pd-img-section">
            <div className="pd-img-box">
              {discount > 0 && <span className="pd-disc-badge">-{discount}%</span>}
              <motion.img
                src={product.image} alt={product.name}
                className={`pd-img ${imgLoaded ? 'loaded' : ''}`}
                onLoad={() => setImgLoaded(true)}
                onError={e => { e.target.src='https://via.placeholder.com/400x400?text=Product'; setImgLoaded(true); }}
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: imgLoaded ? 1 : 0, scale: 1 }}
                transition={{ duration: 0.4 }}
              />
            </div>
            {product.aiRecommendScore && (
              <div className="pd-ai-score-box">
                <span className="pd-ai-icon">🧠</span>
                <div className="pd-ai-label">AI Recommend Score</div>
                <div className="pd-ai-bar-wrap">
                  <div className="pd-ai-bar">
                    <motion.div className="pd-ai-fill" initial={{ width: 0 }} animate={{ width: `${product.aiRecommendScore}%` }} transition={{ duration: 1, delay: 0.3 }} />
                  </div>
                  <span className="pd-ai-num">{product.aiRecommendScore}/100</span>
                </div>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="pd-info">
            {product.badge && (
              <span className={`badge badge-orange pd-badge`}>{product.badge}</span>
            )}
            <div className="pd-brand">{product.brand}</div>
            <h1 className="pd-name">{product.name}</h1>
            <StarRating rating={product.rating} reviews={product.reviews} large />

            {/* Price */}
            <div className="pd-price-block">
              <div className="pd-price-row">
                <span className="pd-rupee">₹</span>
                <span className="pd-price">{priceINR.toLocaleString('en-IN')}</span>
              </div>
              <div className="pd-price-meta">
                <span className="pd-orig">M.R.P: ₹{origINR.toLocaleString('en-IN')}</span>
                {discount > 0 && <span className="pd-save">({discount}% off)</span>}
              </div>
              <p className="pd-tax-note">Inclusive of all taxes. FREE Delivery.</p>
            </div>

            {/* Stock */}
            {product.stock <= 20 ? (
              <div className="pd-stock-low">⚡ Only {product.stock} left in stock – order soon!</div>
            ) : (
              <div className="pd-in-stock">✅ In Stock</div>
            )}

            {/* Description */}
            <p className="pd-desc">{product.description}</p>

            {/* Quantity */}
            <div className="pd-qty-row">
              <span className="pd-qty-label">Quantity:</span>
              <div className="qty-control">
                <button className="qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span className="qty-val">{qty}</span>
                <button className="qty-btn" onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
              </div>
            </div>

            {/* CTAs */}
            <div className="pd-ctas">
              <motion.button className="btn btn-primary btn-lg pd-cart-btn" onClick={handleAddToCart} disabled={adding} whileTap={{ scale: 0.97 }}>
                {adding ? <><div className="spinner" /> Adding...</> : <><span>🛒</span> Add to Cart</>}
              </motion.button>
              <motion.button className="btn btn-outline btn-lg pd-buy-btn" onClick={handleBuyNow} disabled={adding} whileTap={{ scale: 0.97 }}>
                ⚡ Buy Now
              </motion.button>
            </div>

            <motion.button className={`pd-wish-btn ${wished ? 'on' : ''}`} onClick={handleWishlist} disabled={wishLoading} whileTap={{ scale: 0.9 }}>
              {wished ? '❤️ Wishlisted' : '🤍 Add to Wishlist'}
            </motion.button>

            {/* Delivery box */}
            <div className="pd-delivery-box">
              <div className="pdb-row"><span>🚚</span><div><strong>Free Delivery</strong><p>Estimated delivery: Tomorrow by 9 PM</p></div></div>
              <div className="pdb-row"><span>↩️</span><div><strong>30-Day Returns</strong><p>Free returns within 30 days of delivery</p></div></div>
              <div className="pdb-row"><span>🔒</span><div><strong>Secure Transaction</strong><p>Your transaction is secure with 256-bit SSL</p></div></div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="pd-tabs-section">
          <div className="pd-tabs">
            {['overview', 'specifications', 'reviews'].map(t => (
              <button key={t} className={`pd-tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          <div className="pd-tab-content">
            {activeTab === 'overview' && (
              <div className="tab-overview">
                <h3>About {product.name}</h3>
                <p>{product.description}</p>
                <p>With an exceptional AI Recommend Score of <strong>{product.aiRecommendScore}/100</strong>, this product consistently receives top marks from our behavioral AI engine. Rated <strong>{product.rating}★</strong> by {product.reviews?.toLocaleString()} verified buyers.</p>
              </div>
            )}
            {activeTab === 'specifications' && (
              <div className="tab-specs">
                {product.specs ? (
                  <table className="specs-table">
                    <tbody>
                      {Object.entries(product.specs).map(([k, v]) => (
                        <tr key={k}><td className="spec-key">{k}</td><td className="spec-val">{v}</td></tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p style={{ color: 'var(--muted)' }}>Specifications not available.</p>}
              </div>
            )}
            {activeTab === 'reviews' && (
              <div className="tab-reviews">
                <div className="review-summary">
                  <div className="rs-score">{product.rating}</div>
                  <div>
                    <StarRating rating={product.rating} reviews={product.reviews} large />
                    <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>Based on {product.reviews?.toLocaleString()} reviews</p>
                  </div>
                </div>
                {[5,4,3,2,1].map(star => (
                  <div key={star} className="rb-row">
                    <span className="rb-star">{star}★</span>
                    <div className="rb-bar"><div className="rb-fill" style={{ width: `${star === 5 ? 72 : star === 4 ? 18 : star === 3 ? 6 : star === 2 ? 2 : 2}%` }} /></div>
                    <span className="rb-pct">{star === 5 ? '72%' : star === 4 ? '18%' : star === 3 ? '6%' : star === 2 ? '2%' : '2%'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="pd-related">
            <h2 className="related-title">Related Products</h2>
            <div className="products-grid">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
