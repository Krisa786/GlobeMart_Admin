/**
 * Authentication Context for GlobeMart Admin
 * Manages user session state and authentication status
 */

'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { authApi, type LoginResponse } from '@/lib/api/auth';

interface User {
  uuid: string;
  email: string;
  full_name: string;
  roles: string[];
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string, twoFaCode?: string) => Promise<LoginResponse>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  clearError: () => void;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  const router = useRouter();

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      // Check if we have a token
      if (!authApi.isAuthenticated()) {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          isAuthenticated: false, 
          user: null 
        }));
        return;
      }

      // Try to get current user
      const response = await authApi.getCurrentUser();
      
      if (response.success && response.data?.user) {
        setState(prev => ({
          ...prev,
          user: response.data!.user!,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        }));
      } else {
        // Token might be invalid, try to refresh
        await refreshToken();
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setState(prev => ({
        ...prev,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Authentication failed',
      }));
    }
  };

  const login = async (email: string, password: string, twoFaCode?: string): Promise<LoginResponse> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      const response = await authApi.login({
        email,
        password,
        two_fa_code: twoFaCode,
      });

      if (response.success) {
        if (response.data?.require_2fa) {
          // 2FA required, don't set user yet
          setState(prev => ({ 
            ...prev, 
            isLoading: false, 
            error: null 
          }));
        } else if (response.data?.user && response.data?.access_token) {
          // Login successful
          setState(prev => ({
            ...prev,
            user: response.data!.user!,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          }));
        }
      } else {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: response.message || 'Login failed',
        }));
      }

      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      throw error;
    }
  };

  const logout = async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      await authApi.logout();
      
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });

      // Redirect to login page
      router.push('/admin/login');
    } catch (error) {
      console.error('Logout failed:', error);
      // Even if logout fails, clear local state
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
      router.push('/admin/login');
    }
  };

  const refreshToken = async () => {
    try {
      const response = await authApi.refreshToken();
      
      if (response.success && response.data?.access_token) {
        // Token refreshed successfully, get user info
        await checkAuth();
      } else {
        // Refresh failed, logout user
        await logout();
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      // Refresh failed, logout user
      await logout();
    }
  };

  const clearError = () => {
    setState(prev => ({ ...prev, error: null }));
  };

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    refreshToken,
    clearError,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Hook for protected routes
export function useRequireAuth() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/admin/login');
    }
  }, [isAuthenticated, isLoading, router]);

  return { isAuthenticated, isLoading, user };
}

// Hook for admin-only routes
export function useRequireAdmin() {
  const { isAuthenticated, isLoading, user } = useRequireAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated && user && !user.roles.includes('ADMIN')) {
      router.push('/admin/unauthorized');
    }
  }, [isAuthenticated, isLoading, user, router]);

  return { isAuthenticated, isLoading, user, isAdmin: user?.roles.includes('ADMIN') };
}
