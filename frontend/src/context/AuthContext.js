'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('aeropath_token');
    if (token) {
      authAPI.getProfile()
        .then((userData) => setUser(userData))
        .catch(() => {
          localStorage.removeItem('aeropath_token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await authAPI.login({ email, password });
    localStorage.setItem('aeropath_token', data.token);
    setUser(data.user);
    return data;
  };

  const register = async (name, email, password) => {
    const data = await authAPI.register({ name, email, password });
    return data;
  };

  const verifyOtp = async (email, otp) => {
    const data = await authAPI.verifyOtp({ email, otp });
    localStorage.setItem('aeropath_token', data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('aeropath_token');
    setUser(null);
  };

  const refreshProfile = async () => {
    try {
      const userData = await authAPI.getProfile();
      setUser(userData);
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ user, login, register, verifyOtp, logout, loading, setUser, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
