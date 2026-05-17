/**
 * Authentication Context
 * Manages global user authentication state across the application
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('tw_token'));
  const [loading, setLoading] = useState(true);

  // ── Fetch current user on mount if token exists ──────────────────────────
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const { data } = await api.get('/auth/me');
          setUser(data.user);
        } catch {
          // Token invalid or expired – clear it
          localStorage.removeItem('tw_token');
          setToken(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, [token]);

  // ── Register ──────────────────────────────────────────────────────────────
  const register = useCallback(async (name, email, password, gender) => {
    const { data } = await api.post('/auth/register', { name, email, password, gender });
    localStorage.setItem('tw_token', data.token);
    setToken(data.token);
    setUser(data.user);
    toast.success(`Welcome to TravelWear AI, ${data.user.name}! 🎉`);
    return data;
  }, []);

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('tw_token', data.token);
    setToken(data.token);
    setUser(data.user);
    toast.success(`Welcome back, ${data.user.name}! ✈️`);
    return data;
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem('tw_token');
    setToken(null);
    setUser(null);
    toast.success('Logged out successfully');
  }, []);

  // ── Update user profile locally ───────────────────────────────────────────
  const updateUser = useCallback((updatedUser) => {
    setUser((prev) => ({ ...prev, ...updatedUser }));
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, register, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
