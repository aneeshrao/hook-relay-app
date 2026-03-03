import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import api from '../lib/api';
import type { User, AuthTokens } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, passwordConfirm: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!user;

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      fetchUser().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function fetchUser() {
    try {
      const { data } = await api.get('/api/auth/me/');
      setUser(data.data);
    } catch {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      setUser(null);
    }
  }

  async function login(email: string, password: string) {
    const { data } = await api.post('/api/auth/login/', { email, password });
    const tokens: AuthTokens = data.data.tokens;
    localStorage.setItem('access_token', tokens.access);
    localStorage.setItem('refresh_token', tokens.refresh);
    setUser(data.data.user);
  }

  async function register(name: string, email: string, password: string, passwordConfirm: string) {
    const { data } = await api.post('/api/auth/register/', {
      name,
      email,
      password,
      password_confirm: passwordConfirm,
    });
    const tokens: AuthTokens = data.data.tokens;
    localStorage.setItem('access_token', tokens.access);
    localStorage.setItem('refresh_token', tokens.refresh);
    setUser(data.data.user);
  }

  async function logout() {
    const refreshToken = localStorage.getItem('refresh_token');
    try {
      await api.post('/api/auth/logout/', { refresh: refreshToken });
    } catch {
      // Logout even if API call fails
    }
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
  }

  async function refreshUser() {
    await fetchUser();
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
