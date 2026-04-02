import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useAI } from '../context/AIContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout, cartCount } = useAuth();
  const { fatigueScore } = useAI();
  const [searchQ, setSearchQ] = useState('');
  const [searchCat, setSearchCat] = useState('All');
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const profileRef = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (!profileRef.current?.contains(e.target)) setProfileOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) {
      const params = new URLSearchParams({ search: searchQ.trim() });
      if (searchCat !== 'All') params.set('category', searchCat);
      navigate(`/?${params.toString()}`);
    }
  };

  const fatigueColor =
    fatigueScore >= 75 ? '#ef4444' :
    fatigueScore >= 55 ? '#f97316' :
    fatigueScore >= 30 ? '#f59e0b' : '#22c55e';

  return (
    <nav className="navbar">
      <div className="navbar-strip">
        <div className="container strip-inner">
          <span>🚚 Free delivery on orders over ₹499</span>
          <span>🔒 100% Secure Payments</span>
          <span>↩️ Easy 30-day returns</span>
        </div>
      </div>

      <div className="navbar-main">
        <div className="container nav-inner">
          <Link to="/" className="nav-logo">
            <span className="logo-amaz">Amaz</span><span className="logo-cart">Cart</span>
            <span className="logo-ai-badge">AI</span>
          </Link>

          <form className="nav-search" onSubmit={handleSearch}>
            <select className="search-cat-select" value={searchCat} onChange={e => setSearchCat(e.target.value)}>
              <option>All</option>
              <option>Electronics</option>
              <option>Smartphones</option>
              <option>Fashion</option>
              <option>Footwear</option>
              <option>Home & Kitchen</option>
              <option>Books</option>
              <option>Toys</option>
              <option>Sports</option>
            </select>
            <input
              type="text"
              placeholder="Search products, brands and more..."
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn">🔍</button>
          </form>

          <div className="nav-actions">
            {fatigueScore > 10 && (
              <motion.div className="ai-indicator" initial={{ scale: 0 }} animate={{ scale: 1 }} title={`AI Fatigue Score: ${fatigueScore}/100`}>
                <div className="ai-ind-label">🧠 AI</div>
                <div className="ai-ind-bar">
                  <div className="ai-ind-fill" style={{ width: `${fatigueScore}%`, background: fatigueColor }} />
                </div>
                <span className="ai-ind-val" style={{ color: fatigueColor }}>{fatigueScore}</span>
              </motion.div>
            )}

            {user ? (
              <div className="profile-wrap" ref={profileRef}>
                <button className="profile-btn" onClick={() => setProfileOpen(o => !o)}>
                  <img src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} alt={user.name} className="profile-avatar" onError={e => e.target.src='https://api.dicebear.com/7.x/avataaars/svg?seed=user'} />
                  <div className="profile-text">
                    <span className="profile-hi">Hello,</span>
                    <span className="profile-name">{user.name?.split(' ')[0]}</span>
                  </div>
                  <span className="profile-chevron">▾</span>
                </button>
                <AnimatePresence>
                  {profileOpen && (
                    <motion.div className="profile-dropdown"
                      initial={{ opacity: 0, y: -10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.96 }}
                      transition={{ duration: 0.18 }}>
                      <div className="pd-header">
                        <img src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} alt="" className="pd-avatar" onError={e => e.target.src='https://api.dicebear.com/7.x/avataaars/svg?seed=user'} />
                        <div>
                          <div className="pd-name">{user.name}</div>
                          <div className="pd-email">{user.email}</div>
                          <span className="badge badge-orange">{(user.plan || 'free').toUpperCase()}</span>
                        </div>
                      </div>
                      <div className="pd-links">
                        <Link to="/orders" onClick={() => setProfileOpen(false)}>📦 My Orders</Link>
                        <Link to="/wishlist" onClick={() => setProfileOpen(false)}>❤️ Wishlist</Link>
                        {user.role === 'admin' && <Link to="/admin" onClick={() => setProfileOpen(false)}>📊 Admin Dashboard</Link>}
                        <button onClick={() => { logout(); setProfileOpen(false); navigate('/'); }}>🚪 Logout</button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="btn btn-sm btn-primary">Sign In</Link>
            )}

            <Link to="/wishlist" className="nav-icon-btn" title="Wishlist">
              <span className="ib-icon">❤️</span>
              <span className="ib-label hide-mobile">Wishlist</span>
            </Link>

            <Link to="/cart" className="nav-cart-btn">
              <span className="cart-icon">🛒</span>
              <div className="cart-text">
                <span className="cart-label">Cart</span>
                {cartCount > 0 && (
                  <motion.span className="cart-count" key={cartCount} initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    {cartCount}
                  </motion.span>
                )}
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="navbar-sub">
        <div className="container subnav-inner">
          {['Electronics', 'Smartphones', 'Fashion', 'Footwear', 'Home & Kitchen', 'Books', 'Toys', 'Sports'].map(cat => (
            <Link key={cat} to={`/?category=${encodeURIComponent(cat)}`} className="subnav-link">{cat}</Link>
          ))}
          <Link to="/deals" className="subnav-link subnav-deal">🔥 Today's Deals</Link>
        </div>
      </div>
    </nav>
  );
}
