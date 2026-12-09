import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getUser,
  saveUser,
  getAccessToken,
  saveAuthTokens,
  clearAuth,
} from '../services/secureStore';
import { mobileApiRequest } from '../services/apiClient';

export interface AuthUser {
  id: string;
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'CUSTOMER' | 'PROVIDER' | 'ADMIN' | 'SUPER_ADMIN' | 'MANAGER' | 'SUPPORT';
  status?: string;
  avatarUrl?: string;
  providerId?: string;
  businessName?: string;
  isEmailVerified?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  role: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<{ success: boolean; error?: string; user?: AuthUser }>;
  register: (data: any) => Promise<{ success: boolean; error?: string; user?: AuthUser }>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateUserLocal: (updated: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => ({ success: false }),
  register: async () => ({ success: false }),
  logout: async () => {},
  refreshProfile: async () => {},
  updateUserLocal: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore authenticated session on boot
  const restoreSession = useCallback(async () => {
    try {
      const [cachedUser, token] = await Promise.all([getUser(), getAccessToken()]);

      if (cachedUser) {
        setUser(cachedUser);
      }

      if (token) {
        // Validate with backend in background
        const res = await mobileApiRequest('/auth/me');
        if (res.success && res.data?.user) {
          const u = res.data.user;
          setUser(u);
          await saveUser(u);
        } else if (res.error?.code === 'TOKEN_EXPIRED' || res.error?.code === 'UNAUTHORIZED') {
          // If completely unrecoverable, clear session
          await clearAuth();
          setUser(null);
        }
      }
    } catch {
      // Offline / probe failure - retain cached user if present
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = async (credentials: { email: string; password: string }) => {
    try {
      const res = await mobileApiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });

      if (res.success && res.data) {
        const { user: loggedInUser, accessToken, refreshToken, token } = res.data;
        const finalAccess = accessToken || token;
        const finalRefresh = refreshToken || token;

        if (finalAccess && finalRefresh) {
          await saveAuthTokens(finalAccess, finalRefresh);
        }
        if (loggedInUser) {
          await saveUser(loggedInUser);
          setUser(loggedInUser);
        }
        return { success: true, user: loggedInUser };
      }

      return {
        success: false,
        error: res.error?.message || 'Invalid email or password. Please verify credentials.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || 'Unable to connect to login server.',
      };
    }
  };

  const register = async (userData: any) => {
    try {
      const res = await mobileApiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });

      if (res.success && res.data) {
        const { user: registeredUser, accessToken, refreshToken, token } = res.data;
        const finalAccess = accessToken || token;
        const finalRefresh = refreshToken || token;

        if (finalAccess && finalRefresh) {
          await saveAuthTokens(finalAccess, finalRefresh);
        }
        if (registeredUser) {
          await saveUser(registeredUser);
          setUser(registeredUser);
        }
        return { success: true, user: registeredUser };
      }

      return {
        success: false,
        error: res.error?.message || 'Registration failed. Please check your details.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || 'Unable to complete registration.',
      };
    }
  };

  const logout = async () => {
    try {
      await mobileApiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
    } finally {
      await clearAuth();
      setUser(null);
    }
  };

  const refreshProfile = async () => {
    try {
      const res = await mobileApiRequest('/users/profile');
      if (res.success && res.data) {
        setUser(res.data);
        await saveUser(res.data);
      }
    } catch {}
  };

  const updateUserLocal = (updated: Partial<AuthUser>) => {
    setUser((prev) => {
      if (!prev) return null;
      const next = { ...prev, ...updated };
      saveUser(next).catch(() => {});
      return next;
    });
  };

  const role = user?.role || null;
  const isAuthenticated = Boolean(user && user.id);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        refreshProfile,
        updateUserLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
