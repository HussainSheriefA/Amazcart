import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAI } from '../context/AIContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import api from '../utils/api';
import './Home.css';

const CATEGORIES = ['All', 'Electronics', 'Smartphones', 'Fashion', 'Footwear', 'Home & Kitchen', 'Books', 'Toys', 'Sports'];
const SORT_OPTIONS = [
  { value: '', label: '⭐ Relevance' },
  { value: 'price_asc', label: '💰 Price: Low to High' },
  { value: 'price_desc', label: '💎 Price: High to Low' },
  { value: 'rating', label: '🌟 Top Rated' },
  { value: 'reviews', label: '💬 Most Reviewed' },
];

const HERO_SLIDES = [
  {
    title: 'AI Picks Just For You',
    subtitle: 'Our engine analyzes your behavior to surface the best products before you even ask.',
    cta: 'Explore AI Picks',
    bg: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    accent: '#FF9100',
    emoji: '🧠',
  },
  {
    title: 'Summer Electronics Sale',
    subtitle: 'Up to 45% off on top brands. Limited time deals on phones, laptops & more.',
    cta: 'Shop Electronics',
    bg: 'linear-gradient(135deg, #0f3460 0%, #533483 50%, #e94560 100%)',
    accent: '#fbbf24',
    emoji: '⚡',
    link: '/?category=Electronics',
  },
  {
    title: 'Fashion Forward',
    subtitle: 'New season styles from top brands. Free delivery on all fashion orders.',
    cta: 'See New Arrivals',
    bg: 'linear-gradient(135deg, #134e5e, #71b280)',
    accent: '#a7f3d0',
    emoji: '👗',
    link: '/?category=Fashion',
  },
];

function FatigueAlert({ onDismiss, onSeeTop3 }) {
  return (
    <motion.div className="fatigue-alert" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }}>
      <div className="fa-head">
        <span className="fa-icon">🧠</span>
        <div>
          <div className="fa-title">Decision Fatigue Detected</div>
          <div className="fa-sub">AI Confidence dropping…</div>
        </div>
      </div>
      <p className="fa-body">
        You've been browsing for a while. Our AI has narrowed down the <strong>Top 3 Perfect Picks</strong> based on your session — let us help you decide!
      </p>
      <div className="fa-actions">
        <button className="fa-btn-primary" onClick={onSeeTop3}>See My Top 3 →</button>
        <button className="fa-btn-dismiss" onClick={onDismiss}>Dismiss</button>
      </div>
    </motion.div>
  );
}

function Top3Panel({ products, onClose }) {
  return (
    <motion.div className="top3-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="top3-panel" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} onClick={e => e.stopPropagation()}>
        <div className="top3-header">
          <div>
            <h2 className="top3-title">🧠 AI's Top 3 Picks For You</h2>
            <p className="top3-sub">Based on your browsing session — curated to end your decision fatigue</p>
          </div>
          <button className="top3-close" onClick={onClose}>✕</button>
        </div>
        <div className="top3-grid">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} aiHighlight rank={i + 1} />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Home() {
  const [searchParams] = useSearchParams();
  const { track, showFatigueAlert, dismissAlert, fetchTop3, top3, adaptation } = useAI();
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [sort, setSort] = useState('');
  const [showTop3Panel, setShowTop3Panel] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const scrollRef = useRef(null);
  const lastScrollY = useRef(0);
  const scrollCount = useRef(0);

  const search = searchParams.get('search') || '';

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      if (sort) params.sort = sort;
      const res = await api.get('/products', { params });
      setProducts(res.products || []);
    } catch { setProducts([]); }
    finally { setLoading(false); }
  }, [search, category, sort]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // Hero autoplay
  useEffect(() => {
    const t = setInterval(() => setHeroIdx(i => (i + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  // Track scroll
  useEffect(() => {
    const handleScroll = () => {
      const delta = Math.abs(window.scrollY - lastScrollY.current);
      if (delta > 100) {
        scrollCount.current += 1;
        lastScrollY.current = window.scrollY;
        if (scrollCount.current % 3 === 0) track('scroll', { y: window.scrollY });
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [track]);

  // Category change tracking
  const handleCategoryChange = (cat) => {
    setCategory(cat);
    track('filter_change', { category: cat });
  };

  const handleSortChange = (s) => {
    setSort(s);
    track('filter_change', { sort: s });
  };

  const handleSeeTop3 = () => {
    dismissAlert();
    fetchTop3().then(() => setShowTop3Panel(true));
  };

  return (
    <div className="page home-page">
      {/* HERO */}
      <div className="hero-section">
        <AnimatePresence mode="wait">
          <motion.div key={heroIdx} className="hero-slide" style={{ background: HERO_SLIDES[heroIdx].bg }}
            initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.5 }}>
            <div className="container hero-inner">
              <motion.div className="hero-content" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
                <div className="hero-emoji">{HERO_SLIDES[heroIdx].emoji}</div>
                <h1 className="hero-title">{HERO_SLIDES[heroIdx].title}</h1>
                <p className="hero-subtitle">{HERO_SLIDES[heroIdx].subtitle}</p>
                <Link to={HERO_SLIDES[heroIdx].link || '/'} className="btn btn-lg hero-cta" style={{ background: HERO_SLIDES[heroIdx].accent, color: '#1a1a2e' }}>
                  {HERO_SLIDES[heroIdx].cta} →
                </Link>
              </motion.div>
              <div className="hero-graphic">
                <div className="hero-circle" style={{ borderColor: HERO_SLIDES[heroIdx].accent + '40' }}>
                  <span style={{ fontSize: 80 }}>{HERO_SLIDES[heroIdx].emoji}</span>
                </div>
              </div>
            </div>
            <div className="hero-dots">
              {HERO_SLIDES.map((_, i) => (
                <button key={i} className={`hero-dot ${i === heroIdx ? 'active' : ''}`} onClick={() => setHeroIdx(i)} />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* PROMO STRIP */}
      <div className="promo-strip">
        <div className="container promo-inner">
          {[
            { icon: '🚀', title: 'Free Delivery', sub: 'On orders over ₹499' },
            { icon: '🔄', title: '30-Day Returns', sub: 'Hassle-free returns' },
            { icon: '🔒', title: 'Secure Payment', sub: '100% protected' },
            { icon: '🏆', title: 'Best Prices', sub: 'AI-optimized deals' },
          ].map(f => (
            <div key={f.title} className="promo-item">
              <span className="promo-icon">{f.icon}</span>
              <div>
                <div className="promo-title">{f.title}</div>
                <div className="promo-sub">{f.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="container home-content">
        {/* Category chips */}
        <div className="cat-chips-row">
          {CATEGORIES.map(cat => (
            <button key={cat} className={`cat-chip ${category === cat ? 'active' : ''}`} onClick={() => handleCategoryChange(cat)}>
              {cat}
            </button>
          ))}
        </div>

        {/* Toolbar */}
        <div className="home-toolbar">
          <div className="toolbar-left">
            <h2 className="toolbar-title">
              {search ? `Results for "${search}"` : category === 'All' ? 'All Products' : category}
              <span className="toolbar-count">{products.length} items</span>
            </h2>
          </div>
          <div className="toolbar-right">
            <select className="sort-select" value={sort} onChange={e => handleSortChange(e.target.value)}>
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {/* AI Adaptation Banner */}
        {adaptation.level !== 'low' && (
          <motion.div className={`ai-adapt-banner level-${adaptation.level}`} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <span className="aab-icon">🧠</span>
            <div className="aab-text">
              <strong>AI is helping you decide</strong> — 
              {adaptation.level === 'critical' ? ' You seem very fatigued. Showing only top recommendations.' :
               adaptation.level === 'high' ? ' Browsing fatigue detected. Top picks highlighted.' :
               ' Mild fatigue detected. AI recommendations activated.'}
            </div>
            {adaptation.showTop3 && (
              <button className="aab-btn" onClick={handleSeeTop3}>See Top 3 →</button>
            )}
          </motion.div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="products-grid">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="pcard-skeleton">
                <div className="skeleton" style={{ height: 200 }} />
                <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="skeleton" style={{ height: 12, width: '40%' }} />
                  <div className="skeleton" style={{ height: 14, width: '90%' }} />
                  <div className="skeleton" style={{ height: 14, width: '70%' }} />
                  <div className="skeleton" style={{ height: 22, width: '55%', marginTop: 4 }} />
                  <div className="skeleton" style={{ height: 40, marginTop: 8 }} />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h2>No products found</h2>
            <p>Try adjusting your search or category filter</p>
            <button className="btn btn-primary" onClick={() => { setCategory('All'); }}>View All Products</button>
          </div>
        ) : (
          <div className="products-grid">
            {products.map(p => (
              <ProductCard
                key={p.id}
                product={p}
                wishlisted={wishlistIds.has(p.id)}
                aiHighlight={adaptation.showTop3 && p.aiRecommendScore >= 90}
                onWishlistToggle={(id, on) => setWishlistIds(prev => {
                  const s = new Set(prev);
                  on ? s.add(id) : s.delete(id);
                  return s;
                })}
              />
            ))}
          </div>
        )}
      </div>

      {/* Fatigue Alert */}
      <AnimatePresence>
        {showFatigueAlert && (
          <FatigueAlert onDismiss={dismissAlert} onSeeTop3={handleSeeTop3} />
        )}
      </AnimatePresence>

      {/* Top 3 Panel */}
      <AnimatePresence>
        {showTop3Panel && top3.length > 0 && (
          <Top3Panel products={top3} onClose={() => setShowTop3Panel(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
