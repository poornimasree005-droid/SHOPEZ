import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('shopez_token'));
  const [loading, setLoading] = useState(true);
  const [portfolio, setPortfolio] = useState({ balance: 0, holdings: [] });

  // Axios default headers
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('shopez_token', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('shopez_token');
    }
  }, [token]);

  // Load user profile & portfolio balance
  const loadUser = async () => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/auth/me`);
      if (res.data.success) {
        setUser(res.data.data);
        await loadPortfolio();
      } else {
        logout();
      }
    } catch (err) {
      console.error('Error loading user profile:', err.message);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const loadPortfolio = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API_BASE}/trade/portfolio`);
      if (res.data.success) {
        setPortfolio(res.data.data);
      }
    } catch (err) {
      console.error('Error loading portfolio:', err.message);
    }
  };

  // Run on mount
  useEffect(() => {
    loadUser();
  }, [token]);

  // Register User
  const register = async (username, email, password, role = 'USER') => {
    try {
      const res = await axios.post(`${API_BASE}/auth/register`, {
        username,
        email,
        password,
        role
      });
      if (res.data.success) {
        setToken(res.data.token);
        return { success: true };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Registration failed'
      };
    }
  };

  // Login User
  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_BASE}/auth/login`, { email, password });
      if (res.data.success) {
        setToken(res.data.token);
        return { success: true };
      }
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Invalid login credentials'
      };
    }
  };

  // Logout User
  const logout = () => {
    setToken(null);
    setUser(null);
    setPortfolio({ balance: 0, holdings: [] });
    localStorage.removeItem('shopez_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        portfolio,
        register,
        login,
        logout,
        loadPortfolio,
        loadUser,
        API_BASE
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
