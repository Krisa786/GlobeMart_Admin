/**
 * Admin Dashboard Page
 * Protected route that requires admin authentication and proper RBAC validation
 */

'use client';

import { useSession, useRequireAdmin } from '@/contexts/SessionContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SkeletonDashboard } from '@/components/ui/Skeleton';
import { LogOut, User, Shield, BarChart3, Users, Package, ShoppingCart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function DashboardPage() {
  const { user, logout, hasPermission, getDisplayRole, is2FAEnabled } = useSession();
  const { isAuthenticated, isLoading } = useRequireAdmin();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalRoles: 0,
    recentAuditLogs: 0
  });

  // Fetch dashboard stats if user has permission
  useEffect(() => {
    if (isAuthenticated && hasPermission('analytics:read')) {
      // In a real app, this would fetch from the API
      // For now, we'll use mock data
      setStats({
        totalUsers: 1247,
        activeUsers: 1156,
        totalRoles: 4,
        recentAuditLogs: 23
      });
    }
  }, [isAuthenticated, hasPermission]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <ProtectedRoute>
        <SkeletonDashboard />
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-heading-1 mb-2">Admin Dashboard</h1>
          <p className="text-body text-[var(--color-text-secondary)]">
            Welcome to the GlobeMart Admin Panel - {getDisplayRole()}
          </p>
        </div>

        {/* User Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center ring-1 ring-[var(--color-primary)]/20">
                  <User className="h-6 w-6 text-[var(--color-primary)]" />
                </div>
                <div>
                  <h3 className="text-heading-3 mb-1">User Profile</h3>
                  <p className="text-body-sm text-[var(--color-text-secondary)]">{user?.full_name || 'Admin User'}</p>
                  <p className="text-body-sm text-[var(--color-text-secondary)]">{user?.email}</p>
                  <span className="mt-1 inline-flex items-center rounded-md bg-[var(--color-secondary)] px-2 py-0.5 text-xs font-medium text-[var(--color-accent)] ring-1 ring-[var(--color-accent)]/20">
                    {getDisplayRole()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-[var(--color-accent)]/10 flex items-center justify-center ring-1 ring-[var(--color-accent)]/20">
                  <Shield className="h-6 w-6 text-[var(--color-accent)]" />
                </div>
                <div>
                  <h3 className="text-heading-3 mb-1">Security Status</h3>
                  <p className="text-body-sm text-[var(--color-text-secondary)]">2FA {is2FAEnabled() ? 'Enabled' : 'Disabled'}</p>
                  <p className={`text-body-sm ${is2FAEnabled() ? 'text-green-600' : 'text-orange-600'}`}>
                    {is2FAEnabled() ? 'Secure' : 'Setup Recommended'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center ring-1 ring-[var(--color-primary)]/20">
                  <LogOut className="h-6 w-6 text-[var(--color-primary)]" />
                </div>
                <div>
                  <h3 className="text-heading-3 mb-1">Session</h3>
                  <p className="text-body-sm text-[var(--color-text-secondary)]">Active</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {hasPermission('2fa:manage') && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push('/admin/2fa')}
                      >
                        {is2FAEnabled() ? '2FA Settings' : 'Setup 2FA'}
                      </Button>
                    )}
                    <Button variant="secondary" size="sm" onClick={logout}>
                      Logout
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats - Role-based visibility */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {hasPermission('analytics:read') && (
            <>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-heading-3 mb-2">Total Users</h3>
                      <p className="text-3xl font-bold text-[var(--color-primary)]">{stats.totalUsers.toLocaleString()}</p>
                      <p className="text-body-sm text-[var(--color-text-secondary)] mt-1">
                        {stats.activeUsers} active
                      </p>
                    </div>
                    <div className="h-10 w-10 rounded-lg bg-[var(--color-primary)]/5 flex items-center justify-center">
                      <Users className="h-6 w-6 text-[var(--color-primary)]/60" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-heading-3 mb-2">User Roles</h3>
                      <p className="text-3xl font-bold text-[var(--color-primary)]">{stats.totalRoles}</p>
                      <p className="text-body-sm text-[var(--color-text-secondary)] mt-1">
                        Role types configured
                      </p>
                    </div>
                    <div className="h-10 w-10 rounded-lg bg-[var(--color-primary)]/5 flex items-center justify-center">
                      <Shield className="h-6 w-6 text-[var(--color-primary)]/60" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-heading-3 mb-2">Audit Logs</h3>
                      <p className="text-3xl font-bold text-[var(--color-primary)]">{stats.recentAuditLogs}</p>
                      <p className="text-body-sm text-[var(--color-text-secondary)] mt-1">
                        Last 24 hours
                      </p>
                    </div>
                    <div className="h-10 w-10 rounded-lg bg-[var(--color-primary)]/5 flex items-center justify-center">
                      <BarChart3 className="h-6 w-6 text-[var(--color-primary)]/60" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-heading-3 mb-2">System Health</h3>
                      <p className="text-3xl font-bold text-green-600">99.9%</p>
                      <p className="text-body-sm text-[var(--color-text-secondary)] mt-1">
                        Uptime
                      </p>
                    </div>
                    <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center ring-1 ring-green-200">
                      <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Show placeholder cards for users without analytics permission */}
          {!hasPermission('analytics:read') && (
            <div className="col-span-full">
              <Card>
                <CardContent className="p-6 text-center">
                  <BarChart3 className="h-12 w-12 text-[var(--color-text-secondary)] mx-auto mb-4" />
                  <h3 className="text-heading-3 mb-2">Analytics Access Required</h3>
                  <p className="text-body text-[var(--color-text-secondary)]">
                    You need analytics permissions to view dashboard statistics.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Quick Actions - Role-based */}
        <div className="mt-10">
          <h2 className="text-heading-2 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {hasPermission('users:read') && (
              <Button
                variant="outline"
                onClick={() => router.push('/admin/users')}
                className="h-20 flex flex-col items-center justify-center gap-2 hover:shadow-sm"
              >
                <Users className="h-6 w-6" />
                <span>Manage Users</span>
              </Button>
            )}
            
            {hasPermission('products:read') && (
              <Button
                variant="outline"
                onClick={() => router.push('/admin/products')}
                className="h-20 flex flex-col items-center justify-center gap-2 hover:shadow-sm"
              >
                <Package className="h-6 w-6" />
                <span>Manage Products</span>
              </Button>
            )}
            
            {hasPermission('orders:read') && (
              <Button
                variant="outline"
                onClick={() => router.push('/admin/orders')}
                className="h-20 flex flex-col items-center justify-center gap-2 hover:shadow-sm"
              >
                <ShoppingCart className="h-6 w-6" />
                <span>View Orders</span>
              </Button>
            )}
            
            {hasPermission('analytics:read') && (
              <Button
                variant="outline"
                onClick={() => router.push('/admin/analytics')}
                className="h-20 flex flex-col items-center justify-center gap-2 hover:shadow-sm"
              >
                <BarChart3 className="h-6 w-6" />
                <span>View Analytics</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}