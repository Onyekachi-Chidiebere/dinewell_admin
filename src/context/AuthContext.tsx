"use client";

import React, { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react';

interface AdminUser {
  id: number;
  email: string;
  name: string;
  type: string;
  approval_status: number;
  date_created: string;
}

interface AuthContextType {
  user: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: AdminUser, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  getAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  type Session = { accessToken: string; refreshToken: string; renewal?: Promise<string | null> };
  const session = useRef<Session | null>(null);

  useEffect(() => {
    // Remove credentials left by older builds.
    for (const key of ['admin_user', 'admin_access_token', 'admin_refresh_token']) {
      localStorage.removeItem(key);
    }
    setIsLoading(false);
  }, []);

  const login = (profile: AdminUser, accessToken: string, refreshToken: string) => {
    session.current = { accessToken, refreshToken };
    setUser(profile);
  };

  const logout = () => {
    const refreshToken = session.current?.refreshToken;
    session.current = null;
    setUser(null);
    if (refreshToken) {
      void fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
        keepalive: true,
      }).catch(() => {});
    }
  };

  const getAccessToken = useCallback(async () => {
    const current = session.current;
    if (!current) return null;
    // The expiry is a scheduling hint. The API still verifies each token.
    const payload = current.accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    if (JSON.parse(atob(payload)).exp * 1000 > Date.now() + 30000) return current.accessToken;
    if (!current.renewal) {
      current.renewal = (async () => {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: current.refreshToken }),
        });
        if (session.current !== current) return null;
        if (response.status === 401) {
          session.current = null;
          setUser(null);
          return null;
        }
        if (!response.ok) throw new Error('Session renewal temporarily unavailable');
        const pair = await response.json();
        if (session.current !== current) return null;
        if (!pair.accessToken || !pair.refreshToken) throw new Error('Incomplete session');
        session.current = { accessToken: pair.accessToken, refreshToken: pair.refreshToken };
        return pair.accessToken as string;
      })().finally(() => { delete current.renewal; });
    }
    return current.renewal;
  }, []);

  const isAuthenticated = !!user;

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    getAccessToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
