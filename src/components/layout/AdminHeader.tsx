'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Search, User, Menu, LogOut, Settings, Shield, Users, Package, ShoppingCart, BarChart3 } from 'lucide-react';
import { useSession } from '@/contexts/SessionContext';

export function AdminHeader() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { 
    user, 
    logout, 
    hasPermission, 
    getDisplayRole,
    is2FAEnabled 
  } = useSession();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
  };

  const handle2FANavigation = () => {
    setShowUserMenu(false);
    router.push('/admin/2fa');
  };

  const handleUserManagement = () => {
    setShowUserMenu(false);
    router.push('/admin/users');
  };

  const handleProductManagement = () => {
    setShowUserMenu(false);
    router.push('/admin/products');
  };

  const handleOrderManagement = () => {
    setShowUserMenu(false);
    router.push('/admin/orders');
  };

  const handleAnalytics = () => {
    setShowUserMenu(false);
    router.push('/admin/analytics');
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <div className="flex items-center space-x-4">
        <button
          className="p-2 rounded-md hover:bg-gray-100 transition-colors lg:hidden"
          aria-label="Toggle menu"
        >
          <Menu className="h-6 w-6 text-gray-600" />
        </button>
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-[var(--color-primary)] rounded-lg flex items-center justify-center shadow-sm">
            <span className="text-white font-bold text-sm">GM</span>
          </div>
          <h1 className="text-heading-3 text-[var(--color-text-primary)]">
            GlobeMart Admin
          </h1>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent w-64"
          />
        </div>

        <button 
          className="p-2 rounded-md hover:bg-gray-100 transition-colors relative"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5 text-gray-600" />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
            3
          </span>
        </button>

        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="User menu"
            aria-expanded={showUserMenu}
          >
            <div className="w-8 h-8 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary)]/80 rounded-full flex items-center justify-center shadow-sm">
              <User className="h-4 w-4 text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="text-sm font-medium text-[var(--color-text-primary)]">
                {user?.full_name || 'Admin User'}
              </span>
              <span className="text-xs text-[var(--color-text-secondary)] block">
                {getDisplayRole()}
              </span>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-50">
              <div className="px-4 py-2 border-b border-gray-200">
                <p className="text-sm font-medium text-[var(--color-text-primary)]">
                  {user?.full_name || 'Admin User'}
                </p>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {user?.email || 'admin@globemart.com'}
                </p>
                <p className="text-xs text-[var(--color-accent)] font-medium">
                  {getDisplayRole()}
                </p>
              </div>
              
              {/* Role-based navigation items */}
              {hasPermission('users:read') && (
                <button 
                  onClick={handleUserManagement}
                  className="w-full text-left px-4 py-2 text-sm text-[var(--color-text-primary)] hover:bg-gray-100 flex items-center transition-colors"
                  aria-label="Go to User Management"
                >
                  <Users className="h-4 w-4 mr-2" aria-hidden="true" />
                  User Management
                </button>
              )}
              
              {hasPermission('products:read') && (
                <button 
                  onClick={handleProductManagement}
                  className="w-full text-left px-4 py-2 text-sm text-[var(--color-text-primary)] hover:bg-gray-100 flex items-center transition-colors"
                  aria-label="Go to Product Management"
                >
                  <Package className="h-4 w-4 mr-2" aria-hidden="true" />
                  Products
                </button>
              )}
              
              {hasPermission('orders:read') && (
                <button 
                  onClick={handleOrderManagement}
                  className="w-full text-left px-4 py-2 text-sm text-[var(--color-text-primary)] hover:bg-gray-100 flex items-center transition-colors"
                  aria-label="Go to Order Management"
                >
                  <ShoppingCart className="h-4 w-4 mr-2" aria-hidden="true" />
                  Orders
                </button>
              )}
              
              {hasPermission('analytics:read') && (
                <button 
                  onClick={handleAnalytics}
                  className="w-full text-left px-4 py-2 text-sm text-[var(--color-text-primary)] hover:bg-gray-100 flex items-center transition-colors"
                  aria-label="Go to Analytics"
                >
                  <BarChart3 className="h-4 w-4 mr-2" aria-hidden="true" />
                  Analytics
                </button>
              )}
              
              <div className="border-t border-gray-200 my-1"></div>
              
              <button className="w-full text-left px-4 py-2 text-sm text-[var(--color-text-primary)] hover:bg-gray-100 flex items-center">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </button>
              
              {hasPermission('2fa:manage') && (
                <button 
                  onClick={handle2FANavigation}
                  className="w-full text-left px-4 py-2 text-sm text-[var(--color-text-primary)] hover:bg-gray-100 flex items-center"
                >
                  <Shield className="h-4 w-4 mr-2" />
                  {is2FAEnabled() ? '2FA Settings' : 'Setup 2FA'}
                </button>
              )}
              
              <div className="border-t border-gray-200 my-1"></div>
              
              <button 
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm text-[var(--color-text-primary)] hover:bg-gray-100 flex items-center"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
