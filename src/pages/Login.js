import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Auth.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please fill all fields'); return; }
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error('Please fill all fields'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    const { register } = require('../context/AuthContext');
    try {
      const { useAuth: ua } = await import('../context/AuthContext');
      // we need useAuth hook — use it from context
    } catch {}
    setLoading(false);
  };

  const { register } = useAuth();

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error('Please fill all fields'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome to AmazCart 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const fillDemo = () => {
    setForm(f => ({ ...f, email: 'demo@amazcart.com', password: 'demo1234' }));
    setTab('login');
    toast('Demo credentials filled! Click Sign In.', { icon: '👤' });
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <Link to="/" className="auth-logo">
            <span className="logo-amaz">Amaz</span><span className="logo-cart">Cart</span>
            <span className="logo-ai-badge">AI</span>
          </Link>
          <p className="auth-tagline">Shop smarter. Decide faster.<br />Powered by AI.</p>
        </div>
        <div className="auth-features">
          {[
            { icon: '🧠', title: 'AI Fatigue Detection', desc: 'Our AI monitors your browsing and prevents decision fatigue.' },
            { icon: '🎯', title: 'Personalized Picks', desc: 'Smart recommendations tailored to your preferences.' },
            { icon: '⚡', title: 'Real-time Adaptation', desc: 'UI adapts dynamically to help you decide faster.' },
          ].map(f => (
            <div key={f.title} className="auth-feature-item">
              <span className="af-icon">{f.icon}</span>
              <div>
                <div className="af-title">{f.title}</div>
                <div className="af-desc">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="auth-right">
        <motion.div className="auth-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="auth-tabs">
            <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>Sign In</button>
            <button className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Create Account</button>
          </div>

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="auth-form">
              <h2 className="auth-title">Welcome back</h2>
              <p className="auth-sub">Sign in to your AmazCart account</p>

              <div className="form-group">
                <label>Email address</label>
                <input name="email" type="email" className="input" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Password</label>
                <div className="pass-wrap">
                  <input name="password" type={showPass ? 'text' : 'password'} className="input" placeholder="Enter your password" value={form.password} onChange={handleChange} required />
                  <button type="button" className="pass-toggle" onClick={() => setShowPass(s => !s)}>{showPass ? '🙈' : '👁️'}</button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full btn-lg auth-submit" disabled={loading}>
                {loading ? <><div className="spinner" /> Signing in...</> : '🚀 Sign In'}
              </button>

              <div className="auth-divider"><span>or</span></div>
              <button type="button" className="btn btn-secondary btn-full demo-btn" onClick={fillDemo}>
                👤 Use Demo Account
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="auth-form">
              <h2 className="auth-title">Create account</h2>
              <p className="auth-sub">Join millions of smart shoppers</p>

              <div className="form-group">
                <label>Full name</label>
                <input name="name" type="text" className="input" placeholder="John Doe" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Email address</label>
                <input name="email" type="email" className="input" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Password</label>
                <div className="pass-wrap">
                  <input name="password" type={showPass ? 'text' : 'password'} className="input" placeholder="Min. 6 characters" value={form.password} onChange={handleChange} required minLength={6} />
                  <button type="button" className="pass-toggle" onClick={() => setShowPass(s => !s)}>{showPass ? '🙈' : '👁️'}</button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full btn-lg auth-submit" disabled={loading}>
                {loading ? <><div className="spinner" /> Creating account...</> : '✨ Create Account'}
              </button>
            </form>
          )}

          <p className="auth-terms">By continuing, you agree to AmazCart's <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a>.</p>
        </motion.div>
      </div>
    </div>
  );
}
