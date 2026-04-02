import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { AIProvider } from './context/AIContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Lazy load pages
const Home         = React.lazy(() => import('./pages/Home'));
const Login        = React.lazy(() => import('./pages/Login'));
const ProductDetail= React.lazy(() => import('./pages/ProductDetail'));
const Cart         = React.lazy(() => import('./pages/Cart'));
const Checkout     = React.lazy(() => import('./pages/Checkout'));
const Wishlist     = React.lazy(() => import('./pages/Wishlist'));
const Orders       = React.lazy(() => import('./pages/Orders'));

function PageSpinner() {
  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 16 }}>🧠</div>
        <div className="spinner spinner-dark" style={{ width: 36, height: 36, borderTopColor: '#FF9100', borderColor: 'rgba(0,0,0,0.1)', margin: '0 auto' }} />
      </div>
    </div>
  );
}

function AppShell() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<PageSpinner />}>
        <Routes>
          <Route path="/"            element={<Home />} />
          <Route path="/login"       element={<Login />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart"        element={<Cart />} />
          <Route path="/checkout"    element={<Checkout />} />
          <Route path="/wishlist"    element={<Wishlist />} />
          <Route path="/orders"      element={<Orders />} />
          <Route path="/deals"       element={<Navigate to="/?sort=price_asc" replace />} />
          <Route path="*"            element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AIProvider>
          <AppShell />
          <Toaster
            position="bottom-right"
            gutter={10}
            toastOptions={{
              duration: 3000,
              style: {
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: '13px',
                fontWeight: 600,
                borderRadius: '10px',
                boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              },
              success: { style: { borderLeft: '4px solid #16a34a' } },
              error:   { style: { borderLeft: '4px solid #dc2626' } },
            }}
          />
        </AIProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
