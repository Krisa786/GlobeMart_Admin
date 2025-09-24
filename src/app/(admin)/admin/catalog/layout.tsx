'use client';

import { ReactNode } from 'react';
import { useSession } from '@/contexts/SessionContext';
import { PageHeader } from '@/components/layout/PageHeader';
import { usePathname } from 'next/navigation';

interface CatalogLayoutProps {
  children: ReactNode;
}

export default function CatalogLayout({ children }: CatalogLayoutProps) {
  const { isAuthenticated, isLoading, hasPermission } = useSession();
  const pathname = usePathname();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-background-alt)]">
        <div className="flex h-screen">
          {/* Main Content Skeleton */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="h-16 bg-white border-b border-gray-200 animate-pulse" />
            <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
              <div className="space-y-4">
                <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
                <div className="h-64 bg-gray-200 rounded animate-pulse" />
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  // Check if user has catalog permissions
  if (!isAuthenticated || !hasPermission('products:read')) {
    return (
      <div className="min-h-screen bg-[var(--color-background-alt)] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h1 className="text-heading-2 text-[var(--color-text-primary)] mb-2">Access Denied</h1>
          <p className="text-body text-[var(--color-text-secondary)] mb-6">
            You don't have permission to access the catalog management section.
          </p>
          <a 
            href="/admin/dashboard" 
            className="btn-base bg-[var(--color-primary)] text-white px-6 py-3 hover:bg-[var(--color-primary)]/90"
          >
            Return to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <PageHeader pathname={pathname} />
      <main id="main-content" className="flex-1 overflow-x-hidden overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
