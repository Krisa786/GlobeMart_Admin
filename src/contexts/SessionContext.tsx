/**
 * Enhanced Session Context with RBAC Utilities
 * Manages user session state, authentication status, and role-based access control
 */

'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { authService, type User, type LoginRequest, type LoginResponse } from '@/lib/auth.service';
import { SessionPersistence } from '@/lib/session-persistence';
import { apiClient } from '@/lib/api';
import { 
  hasRole, 
  hasAnyRole, 
  hasAllRoles, 
  hasPermission, 
  hasAnyPermission, 
  hasAllPermissions,
  hasRoleLevel,
  isAdmin,
  isSuperAdmin,
  isAuthenticated,
  getHighestRoleLevel,
  getEffectivePermissions,
  canPerformAction,
  getDisplayRole,
  type User as AuthzUser
} from '@/lib/authz';

interface SessionState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  lastChecked: number | null;
}

interface SessionContextType extends SessionState {
  // Authentication methods
  login: (email: string, password: string, twoFaCode?: string) => Promise<LoginResponse>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  clearError: () => void;
  checkAuth: () => Promise<void>;
  
  // RBAC utilities
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  hasAllRoles: (roles: string[]) => boolean;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
  hasRoleLevel: (requiredRole: string) => boolean;
  isAdmin: () => boolean;
  isSuperAdmin: () => boolean;
  canPerformAction: (action: string, resource: string) => boolean;
  getDisplayRole: () => string;
  getEffectivePermissions: () => string[];
  getHighestRoleLevel: () => number;
  
  // User utilities
  getUser: () => User | null;
  is2FAEnabled: () => boolean;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

interface SessionProviderProps {
  children: ReactNode;
}

export function SessionProvider({ children }: SessionProviderProps) {
  const [state, setState] = useState<SessionState>(() => {
    // Initialize state with cached session if available
    const cachedSession = SessionPersistence.loadSession();
    return {
      user: cachedSession?.user || null,
      isAuthenticated: cachedSession?.isAuthenticated || false,
      isLoading: true,
      error: null,
      lastChecked: cachedSession?.lastChecked || null,
    };
  });

  // Track if we've completed the initial auth check
  const [hasInitialized, setHasInitialized] = useState(false);

  const router = useRouter();

  // Check authentication status on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // First try to initialize auth with token refresh
        const authInitialized = await apiClient.initializeAuth();
        
        if (authInitialized) {
          // If initialization was successful, get user info
          await checkAuth();
        } else {
          // If initialization failed, check if we have cached session
          const cachedSession = SessionPersistence.loadSession();
          if (cachedSession?.isAuthenticated && cachedSession.user) {
            setState(prev => ({
              ...prev,
              user: cachedSession.user!,
              isAuthenticated: true,
              isLoading: false,
              error: null,
              lastChecked: Date.now(),
            }));
          } else {
            // No valid session, set as not authenticated
            setState(prev => ({
              ...prev,
              user: null,
              isAuthenticated: false,
              isLoading: false,
              error: null,
              lastChecked: Date.now(),
            }));
          }
        }
      } catch (error) {
        console.error('Auth initialization failed:', error);
        // Fallback to regular auth check
        await checkAuth();
      } finally {
        setHasInitialized(true);
      }
    };
    
    initializeAuth();
  }, []);

  // Set up periodic token refresh to keep session alive
  useEffect(() => {
    if (!isAuthenticated) return;

    const refreshInterval = setInterval(async () => {
      try {
        // Only refresh if we have a valid token and user is authenticated
        if (isAuthenticated && authService.isAuthenticated()) {
          await refreshToken();
        }
      } catch (error) {
        console.warn('Periodic token refresh failed:', error);
        // Don't logout on periodic refresh failure
      }
    }, 5 * 60 * 1000); // Refresh every 5 minutes

    return () => clearInterval(refreshInterval);
  }, [isAuthenticated]);

  // Refresh token when user returns to the tab (visibility change)
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible' && isAuthenticated) {
        try {
          // Check if token needs refresh when user returns to tab
          if (authService.isAuthenticated()) {
            await checkAuth();
          }
        } catch (error) {
          console.warn('Token refresh on visibility change failed:', error);
        }
      }
    };

    // Also handle page focus for better session management
    const handleFocus = async () => {
      if (isAuthenticated) {
        try {
          // Check if token needs refresh when user focuses the page
          if (authService.isAuthenticated()) {
            await checkAuth();
          }
        } catch (error) {
          console.warn('Token refresh on focus failed:', error);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuthenticated]);

  // Add a global error handler for unhandled promise rejections
  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      // Don't let authentication errors crash the app
      if (event.reason?.message?.includes('Authentication failed') || 
          event.reason?.message?.includes('Token refresh failed')) {
        event.preventDefault();
        console.warn('Authentication error handled:', event.reason);
      }
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    return () => window.removeEventListener('unhandledrejection', handleUnhandledRejection);
  }, []);

  const checkAuth = async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      // First, check if we have a cached session that's still valid
      const cachedSession = SessionPersistence.loadSession();
      if (cachedSession?.isAuthenticated && cachedSession.user) {
        // Use cached session immediately to prevent flash of unauthenticated state
        setState(prev => ({
          ...prev,
          user: cachedSession.user!,
          isAuthenticated: true,
          isLoading: false,
          error: null,
          lastChecked: Date.now(),
        }));
      }

      // Then verify with the server
      console.log('🔍 SessionContext: Checking authentication with server...');
      
      // Try to get current user - this will automatically handle token refresh if needed
      const response = await authService.getCurrentUser();
      console.log('📡 SessionContext: Server response:', response);
      
      if (response.success && response.data?.user) {
        const newState = {
          user: response.data!.user!,
          isAuthenticated: true,
          isLoading: false,
          error: null,
          lastChecked: Date.now(),
        };
        setState(prev => ({ ...prev, ...newState }));
        
        // Persist session state
        SessionPersistence.saveSession({
          isAuthenticated: true,
          lastChecked: Date.now(),
          user: response.data!.user!,
        });
      } else {
        // No valid session, set as not authenticated
        setState(prev => ({
          ...prev,
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
          lastChecked: Date.now(),
        }));
        
        // Clear any cached session
        SessionPersistence.clearSession();
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      
      // Check if this is an authentication error that should trigger logout
      const isAuthError = error instanceof Error && 
        (error.message.includes('Authentication failed') || 
         error.message.includes('Token expired') ||
         error.message.includes('Invalid token'));
      
      if (isAuthError) {
        // Authentication failed, clear everything and redirect to login
        setState(prev => ({
          ...prev,
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
          lastChecked: Date.now(),
        }));
        
        // Clear any cached session
        SessionPersistence.clearSession();
        
        // Only redirect if we're not already on a public page
        const currentPath = window.location.pathname;
        const isPublicPage = currentPath.startsWith('/admin/login') || 
                            currentPath.startsWith('/admin/2fa') ||
                            currentPath.startsWith('/admin/reset-password') ||
                            currentPath.startsWith('/admin/invite') ||
                            currentPath.startsWith('/admin/unauthorized');
        
        if (!isPublicPage) {
          router.push('/admin/login');
        }
      } else {
        // Network or other error, keep cached session if available
        const cachedSession = SessionPersistence.loadSession();
        if (cachedSession?.isAuthenticated && cachedSession.user) {
          setState(prev => ({
            ...prev,
            user: cachedSession.user!,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            lastChecked: Date.now(),
          }));
        } else {
          // No cached session, set as not authenticated
          setState(prev => ({
            ...prev,
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
            lastChecked: Date.now(),
          }));
          
          // Clear any cached session
          SessionPersistence.clearSession();
        }
      }
    }
  };

  const login = async (email: string, password: string, twoFaCode?: string): Promise<LoginResponse> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      const response = await authService.login({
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
          const newState = {
            user: response.data!.user!,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            lastChecked: Date.now(),
          };
          setState(prev => ({ ...prev, ...newState }));
          
          // Persist session state
          SessionPersistence.saveSession({
            isAuthenticated: true,
            lastChecked: Date.now(),
            user: response.data!.user!,
          });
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
      
      await authService.logout();
      
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        lastChecked: Date.now(),
      });

      // Clear persisted session
      SessionPersistence.clearSession();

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
        lastChecked: Date.now(),
      });
      
      // Clear persisted session
      SessionPersistence.clearSession();
      
      router.push('/admin/login');
    }
  };

  const refreshToken = async () => {
    try {
      console.log('🔄 SessionContext: Attempting token refresh...');
      const response = await authService.refreshToken();
      
      if (response.success && response.data?.access_token) {
        // Token refreshed successfully, get user info
        console.log('✅ SessionContext: Token refresh successful');
        await checkAuth();
      } else {
        // Refresh failed, clear session
        console.warn('❌ SessionContext: Token refresh failed, clearing session');
        setState(prev => ({
          ...prev,
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
          lastChecked: Date.now(),
        }));
        
        // Clear any cached session
        SessionPersistence.clearSession();
      }
    } catch (error) {
      console.error('❌ SessionContext: Token refresh failed:', error);
      
      // Check if this is a permanent auth failure
      const isPermanentFailure = error instanceof Error && 
        (error.message.includes('Refresh token required') ||
         error.message.includes('Invalid refresh token') ||
         error.message.includes('Token expired'));
      
      if (isPermanentFailure) {
        // Permanent failure, clear session and redirect to login
        setState(prev => ({
          ...prev,
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
          lastChecked: Date.now(),
        }));
        
        // Clear any cached session
        SessionPersistence.clearSession();
        
        // Only redirect if we're not already on a public page
        const currentPath = window.location.pathname;
        const isPublicPage = currentPath.startsWith('/admin/login') || 
                            currentPath.startsWith('/admin/2fa') ||
                            currentPath.startsWith('/admin/reset-password') ||
                            currentPath.startsWith('/admin/invite') ||
                            currentPath.startsWith('/admin/unauthorized');
        
        if (!isPublicPage) {
          router.push('/admin/login');
        }
      } else {
        // Temporary failure, keep current state but mark as not authenticated
        setState(prev => ({
          ...prev,
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
          lastChecked: Date.now(),
        }));
      }
    }
  };

  const clearError = () => {
    setState(prev => ({ ...prev, error: null }));
  };

  const getUser = () => state.user;

  const is2FAEnabled = () => state.user?.is_2fa_enabled || false;

  // RBAC utility functions
  const rbacUtils = {
    hasRole: (role: string) => hasRole(state.user, role),
    hasAnyRole: (roles: string[]) => hasAnyRole(state.user, roles),
    hasAllRoles: (roles: string[]) => hasAllRoles(state.user, roles),
    hasPermission: (permission: string) => hasPermission(state.user, permission),
    hasAnyPermission: (permissions: string[]) => hasAnyPermission(state.user, permissions),
    hasAllPermissions: (permissions: string[]) => hasAllPermissions(state.user, permissions),
    hasRoleLevel: (requiredRole: string) => hasRoleLevel(state.user, requiredRole),
    isAdmin: () => isAdmin(state.user),
    isSuperAdmin: () => isSuperAdmin(state.user),
    canPerformAction: (action: string, resource: string) => canPerformAction(state.user, action, resource),
    getDisplayRole: () => getDisplayRole(state.user),
    getEffectivePermissions: () => getEffectivePermissions(state.user),
    getHighestRoleLevel: () => getHighestRoleLevel(state.user),
  };

  const value: SessionContextType = {
    ...state,
    login,
    logout,
    refreshToken,
    clearError,
    checkAuth,
    getUser,
    is2FAEnabled,
    ...rbacUtils,
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextType {
  const context = useContext(SessionContext);
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
}

// Hook for protected routes
export function useRequireAuth() {
  const { isAuthenticated, isLoading, user, lastChecked } = useSession();
  const router = useRouter();

  useEffect(() => {
    // Only redirect if we're sure the user is not authenticated
    // and we're not on a public page
    if (!isLoading && !isAuthenticated) {
      const currentPath = window.location.pathname;
      const isPublicPage = currentPath.startsWith('/admin/login') || 
                          currentPath.startsWith('/admin/2fa') ||
                          currentPath.startsWith('/admin/reset-password') ||
                          currentPath.startsWith('/admin/invite') ||
                          currentPath.startsWith('/admin/unauthorized') ||
                          currentPath === '/404' ||
                          currentPath === '/not-found';
      
      if (!isPublicPage) {
        // Add a longer delay to prevent rapid redirects and allow for token refresh
        const timeoutId = setTimeout(() => {
          // Double-check authentication state before redirecting
          // Also check if we have a cached session that might be valid
          const cachedSession = SessionPersistence.loadSession();
          if (!isAuthenticated && !isLoading && !cachedSession?.isAuthenticated) {
            router.push('/admin/login');
          }
        }, 1000); // Increased delay to 1 second
        
        return () => clearTimeout(timeoutId);
      }
    }
  }, [isAuthenticated, isLoading, router, lastChecked]);

  return { isAuthenticated, isLoading, user };
}

// Hook for admin-only routes
export function useRequireAdmin() {
  const { isAuthenticated, isLoading, user } = useRequireAuth();
  const { isAdmin } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated && user && !isAdmin()) {
      router.push('/admin/unauthorized');
    }
  }, [isAuthenticated, isLoading, user, isAdmin, router]);

  return { isAuthenticated, isLoading, user, isAdmin: isAdmin() };
}

// Hook for super admin-only routes
export function useRequireSuperAdmin() {
  const { isAuthenticated, isLoading, user } = useRequireAuth();
  const { isSuperAdmin } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated && user && !isSuperAdmin()) {
      router.push('/admin/unauthorized');
    }
  }, [isAuthenticated, isLoading, user, isSuperAdmin, router]);

  return { isAuthenticated, isLoading, user, isSuperAdmin: isSuperAdmin() };
}

// Hook for role-based access control
export function useRequireRole(requiredRole: string) {
  const { isAuthenticated, isLoading, user } = useRequireAuth();
  const { hasRole } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated && user && !hasRole(requiredRole)) {
      router.push('/admin/unauthorized');
    }
  }, [isAuthenticated, isLoading, user, hasRole, requiredRole, router]);

  return { isAuthenticated, isLoading, user, hasRequiredRole: hasRole(requiredRole) };
}

// Hook for permission-based access control
export function useRequirePermission(requiredPermission: string) {
  const { isAuthenticated, isLoading, user } = useRequireAuth();
  const { hasPermission } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated && user && !hasPermission(requiredPermission)) {
      router.push('/admin/unauthorized');
    }
  }, [isAuthenticated, isLoading, user, hasPermission, requiredPermission, router]);

  return { isAuthenticated, isLoading, user, hasRequiredPermission: hasPermission(requiredPermission) };
}
