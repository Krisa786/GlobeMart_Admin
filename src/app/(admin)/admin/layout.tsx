'use client';

import { ReactNode } from 'react';
import { useSession } from '@/contexts/SessionContext';
import { AdminHeader } from '@/components/layout/AdminHeader';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { Skeleton, SkeletonHeader, SkeletonNavigation, SkeletonDashboard } from '@/components/ui/Skeleton';

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { isAuthenticated, isLoading } = useSession();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-background-alt)]">
        <div className="flex h-screen">
          {/* Sidebar Skeleton */}
          <aside className="w-64 bg-white border-r border-gray-200 shadow-sm">
            <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
              <div className="flex items-center space-x-2">
                <Skeleton className="h-8 w-8 rounded-lg" />
                <Skeleton className="h-6 w-24" />
              </div>
              <Skeleton className="h-8 w-8 rounded-md" />
            </div>
            <div className="px-4 py-6">
              <SkeletonNavigation />
            </div>
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center space-x-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            </div>
          </aside>
          
          {/* Main Content Skeleton */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <SkeletonHeader />
            <main className="flex-1 overflow-x-hidden overflow-y-auto">
              <SkeletonDashboard />
            </main>
          </div>
        </div>
      </div>
    );
  }

  // If not authenticated, don't render the admin layout
  if (!isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[var(--color-background-alt)]">
      <div className="flex h-screen">
        <AdminSidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <AdminHeader />
          <main id="main-content" className="flex-1 overflow-x-hidden overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
