import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Checkout.css';

const STEPS = ['Delivery', 'Payment', 'Review & Pay'];
const PAYMENT_METHODS = [
  { id: 'upi', icon: '📱', label: 'UPI / QR Code', desc: 'Pay instantly with any UPI app' },
  { id: 'card', icon: '💳', label: 'Credit/Debit Card', desc: 'Visa, MasterCard, AmEx accepted' },
  { id: 'netbanking', icon: '🏦', label: 'Net Banking', desc: 'All major banks supported' },
  { id: 'cod', icon: '💵', label: 'Cash on Delivery', desc: 'Pay when you receive your order' },
];

export default function Checkout() {
  const { user, updateCartCount } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(null);

  const [address, setAddress] = useState({ name: user?.name || '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' });
  const [payMethod, setPayMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNo, setCardNo] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    api.get('/cart').then(res => {
      if (res.cart?.length === 0) { navigate('/cart'); return; }
      setCart(res.cart || []);
      setTotal(res.total || 0);
    }).catch(() => navigate('/cart'));
  }, [user, navigate]);

  const handleAddressNext = (e) => {
    e.preventDefault();
    const { name, phone, line1, city, state, pincode } = address;
    if (!name || !phone || !line1 || !city || !state || !pincode) { toast.error('Please fill all address fields'); return; }
    if (!/^\d{10}$/.test(phone)) { toast.error('Please enter a valid 10-digit phone number'); return; }
    if (!/^\d{6}$/.test(pincode)) { toast.error('Please enter a valid 6-digit pincode'); return; }
    setStep(1);
  };

  const handlePaymentNext = (e) => {
    e.preventDefault();
    if (payMethod === 'upi' && !upiId.includes('@')) { toast.error('Enter a valid UPI ID (e.g., name@upi)'); return; }
    if (payMethod === 'card' && (cardNo.length < 16 || !cardExp || cardCvv.length < 3)) { toast.error('Enter valid card details'); return; }
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      const res = await api.post('/orders/place', { address, paymentMethod: payMethod });
      updateCartCount(0);
      setSuccess(res.order);
    } catch (err) {
      toast.error(err.message || 'Failed to place order');
    } finally { setPlacing(false); }
  };

  const totalINR = Math.round(total * 83);
  const savings = cart.reduce((s, i) => s + ((i.product?.originalPrice - i.product?.price) * i.qty * 83), 0);

  if (success) {
    return (
      <div className="page checkout-page">
        <div className="container">
          <motion.div className="order-success" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
            <div className="success-icon">🎉</div>
            <h1 className="success-title">Order Placed Successfully!</h1>
            <p className="success-sub">Your order <strong>{success.id}</strong> has been confirmed.</p>
            <div className="success-details">
              <div className="sd-row"><span>Order ID</span><strong>{success.id}</strong></div>
              <div className="sd-row"><span>Total Paid</span><strong>₹{Math.round(success.total * 83).toLocaleString('en-IN')}</strong></div>
              <div className="sd-row"><span>Estimated Delivery</span><strong>{new Date(success.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}</strong></div>
              <div className="sd-row"><span>Payment Method</span><strong>{PAYMENT_METHODS.find(m => m.id === success.paymentMethod)?.label}</strong></div>
            </div>
            <div className="success-actions">
              <Link to="/orders" className="btn btn-primary btn-lg">📦 Track My Order</Link>
              <Link to="/" className="btn btn-secondary btn-lg">Continue Shopping</Link>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="page checkout-page">
      <div className="container">
        <div className="page-header">
          <h1>Secure Checkout 🔒</h1>
        </div>

        {/* Step indicator */}
        <div className="step-indicator">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`step-item ${i <= step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
                <div className="step-num">{i < step ? '✓' : i + 1}</div>
                <span className="step-label">{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`step-line ${i < step ? 'done' : ''}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="checkout-layout">
          {/* Left: form */}
          <div className="checkout-form-area">
            <AnimatePresence mode="wait">
              {step === 0 && (
                <motion.div key="addr" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                  <div className="co-card">
                    <h3 className="co-card-title">📍 Delivery Address</h3>
                    <form onSubmit={handleAddressNext} className="addr-form">
                      <div className="addr-row">
                        <div className="form-group">
                          <label>Full Name *</label>
                          <input className="input" placeholder="John Doe" value={address.name} onChange={e => setAddress(a => ({ ...a, name: e.target.value }))} required />
                        </div>
                        <div className="form-group">
                          <label>Phone Number *</label>
                          <input className="input" placeholder="10-digit mobile number" value={address.phone} onChange={e => setAddress(a => ({ ...a, phone: e.target.value.replace(/\D/g, '').slice(0,10) }))} required maxLength={10} />
                        </div>
                      </div>
                      <div className="form-group">
                        <label>Address Line 1 *</label>
                        <input className="input" placeholder="House/Flat no., Building, Street" value={address.line1} onChange={e => setAddress(a => ({ ...a, line1: e.target.value }))} required />
                      </div>
                      <div className="form-group">
                        <label>Address Line 2</label>
                        <input className="input" placeholder="Area, Colony, Landmark (optional)" value={address.line2} onChange={e => setAddress(a => ({ ...a, line2: e.target.value }))} />
                      </div>
                      <div className="addr-row">
                        <div className="form-group">
                          <label>City *</label>
                          <input className="input" placeholder="Mumbai" value={address.city} onChange={e => setAddress(a => ({ ...a, city: e.target.value }))} required />
                        </div>
                        <div className="form-group">
                          <label>State *</label>
                          <input className="input" placeholder="Maharashtra" value={address.state} onChange={e => setAddress(a => ({ ...a, state: e.target.value }))} required />
                        </div>
                        <div className="form-group">
                          <label>Pincode *</label>
                          <input className="input" placeholder="400001" value={address.pincode} onChange={e => setAddress(a => ({ ...a, pincode: e.target.value.replace(/\D/g, '').slice(0,6) }))} required maxLength={6} />
                        </div>
                      </div>
                      <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: 8 }}>Continue to Payment →</button>
                    </form>
                  </div>
                </motion.div>
              )}

              {step === 1 && (
                <motion.div key="pay" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                  <div className="co-card">
                    <h3 className="co-card-title">💳 Payment Method</h3>
                    <form onSubmit={handlePaymentNext}>
                      <div className="payment-methods">
                        {PAYMENT_METHODS.map(m => (
                          <label key={m.id} className={`pm-option ${payMethod === m.id ? 'active' : ''}`}>
                            <input type="radio" name="payment" value={m.id} checked={payMethod === m.id} onChange={() => setPayMethod(m.id)} />
                            <span className="pm-icon">{m.icon}</span>
                            <div className="pm-text">
                              <div className="pm-label">{m.label}</div>
                              <div className="pm-desc">{m.desc}</div>
                            </div>
                            {payMethod === m.id && <span className="pm-check">✓</span>}
                          </label>
                        ))}
                      </div>

                      {payMethod === 'upi' && (
                        <div className="pay-detail-box">
                          <div className="form-group">
                            <label>UPI ID</label>
                            <input className="input" placeholder="yourname@upi" value={upiId} onChange={e => setUpiId(e.target.value)} />
                          </div>
                        </div>
                      )}
                      {payMethod === 'card' && (
                        <div className="pay-detail-box">
                          <div className="form-group">
                            <label>Card Number</label>
                            <input className="input" placeholder="1234 5678 9012 3456" value={cardNo} onChange={e => setCardNo(e.target.value.replace(/\D/g,'').slice(0,16))} maxLength={16} />
                          </div>
                          <div className="addr-row">
                            <div className="form-group">
                              <label>Expiry (MM/YY)</label>
                              <input className="input" placeholder="12/26" value={cardExp} onChange={e => setCardExp(e.target.value)} maxLength={5} />
                            </div>
                            <div className="form-group">
                              <label>CVV</label>
                              <input className="input" placeholder="123" value={cardCvv} onChange={e => setCardCvv(e.target.value.replace(/\D/g,'').slice(0,4))} maxLength={4} type="password" />
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="co-btn-row">
                        <button type="button" className="btn btn-secondary" onClick={() => setStep(0)}>← Back</button>
                        <button type="submit" className="btn btn-primary btn-lg">Review Order →</button>
                      </div>
                    </form>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="review" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                  <div className="co-card">
                    <h3 className="co-card-title">📋 Review Your Order</h3>
                    
                    <div className="review-section">
                      <div className="review-label">Delivery To</div>
                      <div className="review-value">{address.name}, {address.phone}</div>
                      <div className="review-value">{address.line1}{address.line2 ? ', ' + address.line2 : ''}</div>
                      <div className="review-value">{address.city}, {address.state} – {address.pincode}</div>
                    </div>

                    <div className="review-section">
                      <div className="review-label">Payment Method</div>
                      <div className="review-value">{PAYMENT_METHODS.find(m => m.id === payMethod)?.icon} {PAYMENT_METHODS.find(m => m.id === payMethod)?.label}</div>
                    </div>

                    <div className="review-items">
                      {cart.map(item => (
                        <div key={item.productId} className="ri-row">
                          <img src={item.product?.image} alt="" className="ri-img" onError={e => e.target.src='https://via.placeholder.com/60'} />
                          <div className="ri-info">
                            <div className="ri-name">{item.product?.name}</div>
                            <div className="ri-meta">Qty: {item.qty}</div>
                          </div>
                          <div className="ri-price">₹{Math.round(item.product?.price * 83 * item.qty).toLocaleString('en-IN')}</div>
                        </div>
                      ))}
                    </div>

                    <div className="co-btn-row" style={{ marginTop: 24 }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
                      <motion.button className="btn btn-primary btn-lg place-order-btn" onClick={handlePlaceOrder} disabled={placing}
                        whileTap={{ scale: 0.97 }}>
                        {placing ? <><div className="spinner" /> Placing...</> : `🎉 Place Order • ₹${(totalINR).toLocaleString('en-IN')}`}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Order summary */}
          <div className="checkout-summary">
            <div className="co-card">
              <h3 className="co-card-title">Order Summary</h3>
              <div className="review-items">
                {cart.slice(0, 3).map(item => (
                  <div key={item.productId} className="ri-row">
                    <img src={item.product?.image} alt="" className="ri-img" onError={e => e.target.src='https://via.placeholder.com/60'} />
                    <div className="ri-info">
                      <div className="ri-name">{item.product?.name?.slice(0, 40)}{item.product?.name?.length > 40 ? '…' : ''}</div>
                      <div className="ri-meta">Qty: {item.qty} • ₹{Math.round(item.product?.price * 83).toLocaleString('en-IN')} each</div>
                    </div>
                  </div>
                ))}
                {cart.length > 3 && <div className="ri-more">+{cart.length - 3} more item{cart.length - 3 !== 1 ? 's' : ''}</div>}
              </div>
              <div className="cs-rows" style={{ marginTop: 16 }}>
                <div className="cs-row"><span>Subtotal</span><span>₹{totalINR.toLocaleString('en-IN')}</span></div>
                {savings > 0 && <div className="cs-row savings"><span>Savings</span><span>−₹{Math.round(savings).toLocaleString('en-IN')}</span></div>}
                <div className="cs-row"><span>Delivery</span><span className="free-delivery">FREE</span></div>
              </div>
              <div className="cs-total">
                <span>Total</span>
                <span>₹{totalINR.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
