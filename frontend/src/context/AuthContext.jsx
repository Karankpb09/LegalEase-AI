import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { SESSION_TIMEOUT_MS } from '../utils/constants';

const AuthContext = createContext(null);

const TOKEN_KEY = 'legalease_token';
const USER_KEY = 'legalease_user';
const LAST_ACTIVITY_KEY = 'legalease_last_activity';

function getTokenExpiryMs(jwtToken) {
  try {
    const parts = String(jwtToken || '').split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));
  const [sessionNotice, setSessionNotice] = useState('');
  const lastActivityWriteRef = useRef(0);

  const persistAuth = useCallback((nextToken, nextUser) => {
    const now = Date.now();
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
    lastActivityWriteRef.current = now;
    setSessionNotice('');
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback((notice = '') => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(LAST_ACTIVITY_KEY);
    setToken(null);
    setUser(null);
    if (typeof notice === 'string' && notice) {
      setSessionNotice(notice);
    }
  }, []);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice('');
  }, []);

  const refreshUser = useCallback(async () => {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (!stored) {
      setLoading(false);
      return null;
    }

    const lastActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY) || 0);
    const jwtExp = getTokenExpiryMs(stored);
    const now = Date.now();

    if ((lastActivity && now - lastActivity >= SESSION_TIMEOUT_MS) || (jwtExp && now >= jwtExp)) {
      logout('Your session expired after 30 minutes of inactivity. Please sign in again.');
      setLoading(false);
      return null;
    }

    if (!lastActivity) {
      localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
      lastActivityWriteRef.current = now;
    }

    try {
      const res = await api.get('/auth/me');
      const nextUser = res.data.data.user;
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
      return nextUser;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Automatic logout after 2 hours of inactivity or JWT expiration
  useEffect(() => {
    if (!token || !user) return undefined;

    let timerId = null;

    const scheduleExpirationCheck = () => {
      if (timerId) clearTimeout(timerId);

      const now = Date.now();
      const lastActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY) || now);
      const idleRemaining = Math.max(0, SESSION_TIMEOUT_MS - (now - lastActivity));
      const jwtExp = getTokenExpiryMs(token);
      const jwtRemaining = jwtExp ? Math.max(0, jwtExp - now) : Infinity;
      const waitMs = Math.min(idleRemaining, jwtRemaining);

      if (waitMs <= 0) {
        logout('You were automatically logged out after 30 minutes of inactivity. Please sign in again.');
        return;
      }

      timerId = setTimeout(() => {
        logout('You were automatically logged out after 30 minutes of inactivity. Please sign in again.');
      }, waitMs);
    };

    const recordActivity = () => {
      const now = Date.now();
      const lastActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY) || now);
      if (now - lastActivity >= SESSION_TIMEOUT_MS) {
        logout('You were automatically logged out after 30 minutes of inactivity. Please sign in again.');
        return;
      }
      if (now - lastActivityWriteRef.current >= 15000) {
        localStorage.setItem(LAST_ACTIVITY_KEY, String(now));
        lastActivityWriteRef.current = now;
        scheduleExpirationCheck();
      }
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'hidden') return;
      const now = Date.now();
      const lastActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY) || now);
      const jwtExp = getTokenExpiryMs(token);
      if (now - lastActivity >= SESSION_TIMEOUT_MS || (jwtExp && now >= jwtExp)) {
        logout('You were automatically logged out after 30 minutes of inactivity. Please sign in again.');
      } else {
        scheduleExpirationCheck();
      }
    };

    const handleStorageSync = (e) => {
      if (e.key === TOKEN_KEY && !e.newValue) {
        setToken(null);
        setUser(null);
      } else if (e.key === LAST_ACTIVITY_KEY && e.newValue) {
        scheduleExpirationCheck();
      }
    };

    scheduleExpirationCheck();

    const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    activityEvents.forEach((evt) => window.addEventListener(evt, recordActivity, { passive: true }));
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('storage', handleStorageSync);

    return () => {
      if (timerId) clearTimeout(timerId);
      activityEvents.forEach((evt) => window.removeEventListener(evt, recordActivity));
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('storage', handleStorageSync);
    };
  }, [token, user, logout]);

  const login = async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    const { token: nextToken, user: nextUser } = res.data.data;
    persistAuth(nextToken, nextUser);
    return nextUser;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    const { token: nextToken, user: nextUser } = res.data.data;
    persistAuth(nextToken, nextUser);
    return nextUser;
  };

  const loginWithToken = useCallback(
    async (nextToken) => {
      localStorage.setItem(TOKEN_KEY, nextToken);
      localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
      const res = await api.get('/auth/me');
      const nextUser = res.data.data.user;
      persistAuth(nextToken, nextUser);
      return nextUser;
    },
    [persistAuth]
  );

  const updateUserState = (nextUser) => {
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        sessionNotice,
        clearSessionNotice,
        login,
        register,
        loginWithToken,
        logout,
        refreshUser,
        updateUserState
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
