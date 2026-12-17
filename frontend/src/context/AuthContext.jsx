import React, { createContext, useContext, useState } from 'react';
import { authApi, extractErrorMessage } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('booknest_jwt_token') || '');
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('booknest_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [expiresAt, setExpiresAt] = useState(() => localStorage.getItem('booknest_jwt_exp') || '');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loginDemo(payload = { email: 'anas@booknest.id' }) {
    setLoading(true);
    setError('');
    try {
      const res = await authApi.demoLogin(payload);
      const { token: jwtToken, user: demoUser, expiresAt: exp } = res.data;
      localStorage.setItem('booknest_jwt_token', jwtToken);
      localStorage.setItem('booknest_user', JSON.stringify(demoUser));
      localStorage.setItem('booknest_jwt_exp', exp);
      setToken(jwtToken);
      setUser(demoUser);
      setExpiresAt(exp);
      setAuthModalOpen(false);
      return true;
    } catch (err) {
      setError(extractErrorMessage(err));
      return false;
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem('booknest_jwt_token');
    localStorage.removeItem('booknest_user');
    localStorage.removeItem('booknest_jwt_exp');
    setToken('');
    setUser(null);
    setExpiresAt('');
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        expiresAt,
        isAuthenticated: Boolean(token && user),
        loading,
        error,
        authModalOpen,
        setAuthModalOpen,
        loginDemo,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
