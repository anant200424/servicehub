import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest, setAccessToken } from '../services/apiClient.js';

export interface User {
  id: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'SUPPORT' | 'PROVIDER' | 'CUSTOMER';
  providerId?: string;
  avatarUrl?: string;
  coverImageUrl?: string;
  bio?: string;
}

interface AuthContextType {
  user: User | null;
  providerId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { email: string; password: string; expectedRole?: string; rememberMe?: boolean }) => Promise<{ success: boolean; user?: User; error?: string }>;
  register: (data: any) => Promise<{ success: boolean; error?: string }>;
  setSession: (data: { user: User; accessToken?: string; providerId?: string }) => void;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [providerId, setProviderId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const initAuth = async () => {
    try {
      const cachedUser = localStorage.getItem('sh_user');
      const cachedProviderId = localStorage.getItem('sh_provider_id');
      const token = sessionStorage.getItem('sh_token');

      // Only attempt verification if there is an active session or cached user
      if (cachedUser || token) {
        let parsedUser: User | null = null;
        if (cachedUser) {
          try {
            parsedUser = JSON.parse(cachedUser);
            setUser(parsedUser);
            setProviderId(cachedProviderId || null);
          } catch {}
        }

        try {
          const profileRes = await apiRequest('/users/profile');
          if (profileRes.success && profileRes.data) {
            const u = profileRes.data;
            setUser(u);
            localStorage.setItem('sh_user', JSON.stringify(u));
          } else if (!parsedUser) {
            setUser(null);
            setProviderId(null);
            setAccessToken(null);
            localStorage.removeItem('sh_user');
            localStorage.removeItem('sh_provider_id');
          }
        } catch {
          if (!parsedUser) {
            setUser(null);
            setProviderId(null);
            setAccessToken(null);
          }
        }
      } else {
        // Pure guest mode: clean initial state without 401 error
        setUser(null);
        setProviderId(null);
      }
    } catch {
      // Offline / error
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    initAuth();

    const handleExpired = () => {
      setUser(null);
      setProviderId(null);
      setAccessToken(null);
      localStorage.removeItem('sh_user');
      localStorage.removeItem('sh_provider_id');
    };

    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, []);

  const login = async (credentials: { email: string; password: string; expectedRole?: string; rememberMe?: boolean }) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    if (res.success && res.data) {
      if (res.data.accessToken) {
        setAccessToken(res.data.accessToken);
      } else {
        setAccessToken(null);
      }
      setUser(res.data.user);
      setProviderId(res.data.providerId || null);
      localStorage.setItem('sh_user', JSON.stringify(res.data.user));
      if (res.data.providerId) {
        localStorage.setItem('sh_provider_id', res.data.providerId);
      } else {
        localStorage.removeItem('sh_provider_id');
      }
      return { success: true, user: res.data.user };
    }

    return {
      success: false,
      error: res.error?.message || 'Login failed. Please verify credentials.',
    };
  };

  const register = async (data: any) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (res.success) {
      return { success: true };
    }

    return {
      success: false,
      error: res.error?.message || 'Registration failed.',
    };
  };

  const setSession = (data: { user: User; accessToken?: string; providerId?: string }) => {
    if (data.accessToken) {
      setAccessToken(data.accessToken);
    } else {
      setAccessToken(null);
    }
    setUser(data.user);
    setProviderId(data.providerId || null);
    localStorage.setItem('sh_user', JSON.stringify(data.user));
    if (data.providerId) {
      localStorage.setItem('sh_provider_id', data.providerId);
    } else {
      localStorage.removeItem('sh_provider_id');
    }
  };

  const logout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      setProviderId(null);
      setAccessToken(null);
      localStorage.removeItem('sh_user');
      localStorage.removeItem('sh_provider_id');
    }
  };

  const refreshProfile = async () => {
    const res = await apiRequest('/users/profile');
    if (res.success && res.data) {
      setUser(res.data);
      localStorage.setItem('sh_user', JSON.stringify(res.data));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        providerId,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        setSession,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
