'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/contexts/SessionContext';

/**
 * Admin Root Page
 * Redirects to dashboard for authenticated admin users
 */
export default function AdminPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user } = useSession();

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated && user) {
        // Redirect to dashboard for authenticated users
        router.replace('/admin/dashboard');
      } else {
        // Redirect to login for unauthenticated users
        router.replace('/admin/login');
      }
    }
  }, [isAuthenticated, isLoading, user, router]);

  // Show loading state while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background-alt)]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary)] mx-auto mb-4"></div>
        <p className="text-[var(--color-text-secondary)]">Redirecting...</p>
      </div>
    </div>
  );
}
