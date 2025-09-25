/**
 * Protected Route Component
 * Wraps admin routes that require authentication
 */

'use client';

import { ReactNode } from 'react';
import { useRequireAdmin } from '@/contexts/SessionContext';

interface ProtectedRouteProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function ProtectedRoute({ children, fallback }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, isAdmin } = useRequireAdmin();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-background-alt)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary)] mx-auto mb-4"></div>
          <p className="text-[var(--color-text-secondary)]">Loading...</p>
        </div>
      </div>
    );
  }

  // Show fallback or redirect if not authenticated
  if (!isAuthenticated || !isAdmin) {
    return fallback || null;
  }

  return <>{children}</>;
}

// Hook for conditional rendering based on auth status
export function useAuthGuard() {
  const { isAuthenticated, isLoading, isAdmin } = useRequireAdmin();
  
  return {
    isAuthenticated,
    isLoading,
    isAdmin,
    canAccess: isAuthenticated && isAdmin,
  };
}
