import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('skynest_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api('/api/auth/me')
      .then((u) => setUser(u))
      .catch(() => {
        localStorage.removeItem('skynest_token');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('skynest_token', token);
    if (userData) setUser(userData);
    else return api('/api/auth/me').then(setUser);
    return Promise.resolve(userData);
  };

  const logout = () => {
    localStorage.removeItem('skynest_token');
    setUser(null);
  };

  const isGuest = () => !user && !localStorage.getItem('skynest_token');

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isGuest }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
