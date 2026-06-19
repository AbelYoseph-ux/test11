import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('it_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [pinVerified, setPinVerified] = useState(() => !!sessionStorage.getItem('it_pin_token'));
  const [loading, setLoading] = useState(false);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('it_token', data.token);
    localStorage.setItem('it_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  const signupOwner = useCallback(async (payload) => {
    const { data } = await api.post('/auth/owner/signup', payload);
    localStorage.setItem('it_token', data.token);
    localStorage.setItem('it_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  const verifyPin = useCallback(async (pin) => {
    const { data } = await api.post('/auth/owner/verify-pin', { pin });
    sessionStorage.setItem('it_pin_token', data.pinToken);
    setPinVerified(true);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('it_token');
    localStorage.removeItem('it_user');
    sessionStorage.removeItem('it_pin_token');
    setUser(null);
    setPinVerified(false);
  }, []);

  // Keep theme attribute on <html> in sync with the owner's saved preference
  useEffect(() => {
    const theme = user?.theme || 'light';
    document.documentElement.setAttribute('data-theme', theme);
  }, [user]);

  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      const next = { ...prev, ...partial };
      localStorage.setItem('it_user', JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signupOwner, logout, verifyPin, pinVerified, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
