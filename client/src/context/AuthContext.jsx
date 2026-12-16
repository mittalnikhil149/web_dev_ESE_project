import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, userService } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('hackmate_token'));
  const [loading, setLoading] = useState(true);

  // Initialize auth state on mount
  useEffect(() => {
    async function initAuth() {
      const storedToken = localStorage.getItem('hackmate_token');
      if (storedToken) {
        try {
          const res = await authService.getMe();
          if (res.success && res.user) {
            setUser(res.user);
          } else {
            logout();
          }
        } catch (error) {
          console.warn('Session expired or invalid, logging out.');
          logout();
        }
      }
      setLoading(false);
    }
    initAuth();
  }, []);

  // Login handler
  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    if (res.success && res.token) {
      localStorage.setItem('hackmate_token', res.token);
      localStorage.setItem('hackmate_user', JSON.stringify(res.user));
      setToken(res.token);
      setUser(res.user);
      return res;
    }
    throw new Error(res.message || 'Login failed.');
  };

  // Register handler
  const register = async (payload) => {
    const res = await authService.register(payload);
    if (res.success && res.token) {
      localStorage.setItem('hackmate_token', res.token);
      localStorage.setItem('hackmate_user', JSON.stringify(res.user));
      setToken(res.token);
      setUser(res.user);
      return res;
    }
    throw new Error(res.message || 'Registration failed.');
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('hackmate_token');
    localStorage.removeItem('hackmate_user');
    setToken(null);
    setUser(null);
  };

  // Refresh user data (e.g. after creating a team or updating profile)
  const refreshUser = async () => {
    try {
      const res = await authService.getMe();
      if (res.success && res.user) {
        setUser(res.user);
        return res.user;
      }
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  // Update profile
  const updateProfile = async (payload) => {
    const res = await userService.updateProfile(payload);
    if (res.success && res.user) {
      setUser((prev) => ({ ...prev, ...res.user }));
      return res;
    }
    throw new Error(res.message || 'Failed to update profile.');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
        refreshUser,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
