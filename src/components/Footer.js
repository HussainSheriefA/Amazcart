import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span className="logo-amaz">Amaz</span><span className="logo-cart">Cart</span>
              <span className="logo-ai-badge">AI</span>
            </Link>
            <p className="footer-tagline">
              India's first AI-powered eCommerce platform with real-time decision fatigue detection. Shop smarter, decide faster.
            </p>
            <div className="footer-socials">
              {['𝕏', '📘', '📸', '▶️'].map((s, i) => (
                <a key={i} href="#social" className="social-btn">{s}</a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div className="footer-col">
            <h4>Shop</h4>
            <ul>
              <li><Link to="/?category=Electronics">Electronics</Link></li>
              <li><Link to="/?category=Smartphones">Smartphones</Link></li>
              <li><Link to="/?category=Fashion">Fashion</Link></li>
              <li><Link to="/?category=Footwear">Footwear</Link></li>
              <li><Link to="/?category=Home & Kitchen">Home & Kitchen</Link></li>
              <li><Link to="/deals">Today's Deals</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div className="footer-col">
            <h4>Account</h4>
            <ul>
              <li><Link to="/login">Sign In / Register</Link></li>
              <li><Link to="/orders">My Orders</Link></li>
              <li><Link to="/wishlist">Wishlist</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
            </ul>
          </div>

          {/* AI Features */}
          <div className="footer-col">
            <h4>AI Features</h4>
            <ul>
              <li><a href="#fatigue">Decision Fatigue Engine</a></li>
              <li><a href="#reco">AI Recommendations</a></li>
              <li><a href="#cognitive">Cognitive Load Score</a></li>
              <li><a href="#confidence">Confidence Meter</a></li>
              <li><a href="#adapt">Adaptive UI</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="footer-bottom">
          <div className="footer-bottom-left">
            <p>© 2024 AmazCart. All rights reserved.</p>
          </div>
          <div className="footer-bottom-right">
            <span>🔒 SSL Secured</span>
            <span>💳 Safe Payments</span>
            <span>🧠 AI Powered</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
