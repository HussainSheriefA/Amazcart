import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = { confirmed: 'badge-green', shipped: 'badge-blue', delivered: 'badge-green', cancelled: 'badge-red', processing: 'badge-orange' };
const STATUS_ICONS = { confirmed: '✅', shipped: '🚚', delivered: '📦', cancelled: '❌', processing: '⏳' };

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  const fetchOrders = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    try {
      const res = await api.get('/orders');
      setOrders(res.orders || []);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  }, [user]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  if (!user) {
    return (
      <div className="page" style={{ paddingBottom: 60 }}>
        <div className="container">
          <div className="empty-state" style={{ paddingTop: 120 }}>
            <div className="empty-icon">📦</div>
            <h2>Please sign in to view your orders</h2>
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
          <h1>📦 My Orders</h1>
          <p>Track all your orders in one place</p>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <div className="spinner spinner-dark" style={{ width: 40, height: 40, borderTopColor: 'var(--primary)', borderColor: 'rgba(0,0,0,0.1)' }} />
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <h2>No orders yet</h2>
            <p>Your order history will appear here once you place your first order</p>
            <Link to="/" className="btn btn-primary btn-lg">Start Shopping</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {orders.map((order, i) => (
              <motion.div key={order.id} className="card" style={{ overflow: 'hidden' }}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                {/* Header */}
                <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: expanded === order.id ? '1px solid var(--border)' : 'none', cursor: 'pointer', background: 'white' }}
                  onClick={() => setExpanded(e => e === order.id ? null : order.id)}>
                  <div style={{ display: 'flex', gap: 20, alignItems: 'center', flex: 1, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Order ID</div>
                      <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--fd)' }}>{order.id}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Placed On</div>
                      <div style={{ fontSize: 13 }}>{new Date(order.placedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Total</div>
                      <div style={{ fontSize: 15, fontWeight: 800, fontFamily: 'var(--fd)' }}>₹{Math.round(order.total * 83).toLocaleString('en-IN')}</div>
                    </div>
                    <span className={`badge ${STATUS_COLORS[order.status] || 'badge-orange'}`}>
                      {STATUS_ICONS[order.status]} {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>
                  <span style={{ fontSize: 18, color: 'var(--muted)', transition: 'transform 0.2s', transform: expanded === order.id ? 'rotate(180deg)' : 'rotate(0)' }}>▾</span>
                </div>

                {/* Details */}
                {expanded === order.id && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '20px 24px', background: 'var(--bg3)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
                      {order.items.map(item => (
                        <div key={item.productId} style={{ display: 'flex', alignItems: 'center', gap: 14, background: 'white', padding: '12px 16px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                          <img src={item.image} alt={item.name} style={{ width: 60, height: 60, objectFit: 'contain', borderRadius: 8, background: 'var(--bg3)' }} onError={e => e.target.src='https://via.placeholder.com/60'} />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>{item.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>Qty: {item.qty} · ₹{Math.round(item.price * 83).toLocaleString('en-IN')} each</div>
                          </div>
                          <div style={{ fontSize: 14, fontWeight: 700 }}>₹{Math.round(item.price * 83 * item.qty).toLocaleString('en-IN')}</div>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                      <div style={{ background: 'white', padding: '14px 16px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 6 }}>Delivering To</div>
                        <div style={{ fontSize: 13 }}>{order.address?.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{order.address?.line1}, {order.address?.city}, {order.address?.state} – {order.address?.pincode}</div>
                      </div>
                      <div style={{ background: 'white', padding: '14px 16px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 6 }}>Est. Delivery</div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--green)' }}>
                          {new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
