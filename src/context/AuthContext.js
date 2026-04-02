import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('amazcart_token');
    if (token) {
      api.get('/auth/me').then(res => {
        setUser(res.user);
        setCartCount(res.user.cart?.reduce((s, i) => s + i.qty, 0) || 0);
      }).catch(() => localStorage.removeItem('amazcart_token')).finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('amazcart_token', res.token);
    setUser(res.user);
    setCartCount(res.user.cart?.reduce((s, i) => s + i.qty, 0) || 0);
    return res;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('amazcart_token', res.token);
    setUser(res.user);
    return res;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('amazcart_token');
    setUser(null);
    setCartCount(0);
    toast.success('Logged out successfully');
  }, []);

  const updateCartCount = useCallback((count) => setCartCount(count), []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, cartCount, updateCartCount, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
