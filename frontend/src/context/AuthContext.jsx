import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TOKEN_KEY } from '../services/api';
import { authService } from '../services/authService';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    postsCount: 0,
    totalLikesReceived: 0,
    totalCommentsReceived: 0,
  });
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setStats({
      postsCount: 0,
      totalLikesReceived: 0,
      totalCommentsReceived: 0,
    });
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const data = await authService.getMe();
      setUser(data.user);
      if (data.stats) {
        setStats(data.stats);
      }
      return data.user;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleExpired = () => {
      clearSession();
      showToast('Your session has expired. Please log in again.', 'info');
    };
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, [clearSession, showToast]);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    // Fetch stats asynchronously after login
    authService
      .getMe()
      .then((meData) => {
        if (meData.stats) setStats(meData.stats);
      })
      .catch(() => {});
    return data;
  }, []);

  const signup = useCallback(async (payload) => {
    const data = await authService.signup(payload);
    localStorage.setItem(TOKEN_KEY, data.token);
    setUser(data.user);
    setStats({
      postsCount: 0,
      totalLikesReceived: 0,
      totalCommentsReceived: 0,
    });
    return data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    showToast('You have been logged out.', 'info');
  }, [clearSession, showToast]);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        stats,
        loading,
        isAuthenticated: Boolean(user),
        login,
        signup,
        logout,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
