'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Users,
  Package,
  ShoppingCart,
  FileText,
  BarChart3,
  AlertTriangle,
  Settings,
  Shield,
  ClipboardList,
  LayoutDashboard,
  FolderTree,
  Warehouse,
  Image,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { useSession } from '@/contexts/SessionContext';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  permission?: string;
  roles?: string[];
  submenu?: NavItem[];
}

const navigation: NavItem[] = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: Home },
  { name: 'Users', href: '/admin/users', icon: Users, permission: 'users:read' },
  { 
    name: 'Catalog', 
    href: '/admin/catalog', 
    icon: Package, 
    permission: 'products:read',
    submenu: [
      { name: 'Overview', href: '/admin/catalog', icon: LayoutDashboard, permission: 'products:read' },
      { name: 'Categories', href: '/admin/catalog/categories', icon: FolderTree, permission: 'products:read' },
      { name: 'Products', href: '/admin/catalog/products', icon: Package, permission: 'products:read' },
      { name: 'Inventory', href: '/admin/catalog/inventory', icon: Warehouse, permission: 'products:read' },
      { name: 'Media', href: '/admin/catalog/media', icon: Image, permission: 'products:read' },
    ]
  },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingCart, permission: 'orders:read' },
  { name: 'Reports', href: '/admin/reports', icon: FileText, permission: 'reports:read' },
  { name: 'Analytics', href: '/admin/analytics', icon: BarChart3, permission: 'analytics:read' },
  { name: 'Alerts', href: '/admin/alerts', icon: AlertTriangle, badge: '5', permission: 'analytics:read' },
  { name: 'Audit Logs', href: '/admin/audit', icon: ClipboardList, permission: 'audit:read' },
  { name: 'Security', href: '/admin/security', icon: Shield, permission: '2fa:manage' },
  { name: 'Settings', href: '/admin/settings', icon: Settings, permission: 'settings:read' },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const { user, hasPermission, hasAnyRole, getDisplayRole } = useSession();

  // Auto-expand catalog if we're on a catalog page
  React.useEffect(() => {
    if (pathname.startsWith('/admin/catalog')) {
      setExpandedItems(prev => prev.includes('Catalog') ? prev : [...prev, 'Catalog']);
    }
  }, [pathname]);

  const toggleExpanded = (itemName: string) => {
    setExpandedItems(prev => 
      prev.includes(itemName) 
        ? prev.filter(name => name !== itemName)
        : [...prev, itemName]
    );
  };

  return (
    <aside className={`${
      isCollapsed ? 'w-16' : 'w-64'
    } bg-white border-r border-gray-200 shadow-sm transition-all duration-300 ease-in-out flex flex-col`}>
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
        {!isCollapsed && (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-[var(--color-primary)] rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-sm">GM</span>
            </div>
            <span className="text-lg font-semibold text-[var(--color-text-primary)]">
              GlobeMart
            </span>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded-md hover:bg-gray-100 transition-colors"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg
            className={`h-5 w-5 text-gray-600 transition-transform ${isCollapsed ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
            />
          </svg>
        </button>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const isExpanded = expandedItems.includes(item.name);
          const hasSubmenu = item.submenu && item.submenu.length > 0;
          
          // Check if user has permission to see this navigation item
          const hasAccess = !item.permission || hasPermission(item.permission);
          const hasRoleAccess = !item.roles || hasAnyRole(item.roles);
          
          if (!hasAccess || !hasRoleAccess) {
            return null;
          }

          return (
            <div key={item.name} className="space-y-1">
              {/* Main Navigation Item */}
              <div className="flex items-center">
                {hasSubmenu ? (
                  <button
                    onClick={() => toggleExpanded(item.name)}
                    className={`${
                      isActive
                        ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]'
                        : 'text-[var(--color-text-secondary)] hover:bg-gray-50 hover:text-[var(--color-text-primary)]'
                    } group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors w-full`}
                    title={isCollapsed ? item.name : undefined}
                  >
                    <item.icon
                      className={`${
                        isActive
                          ? 'text-[var(--color-primary)]'
                          : 'text-gray-400 group-hover:text-gray-500'
                      } ${isCollapsed ? 'h-5 w-5' : 'mr-3 h-5 w-5'}`}
                      aria-hidden="true"
                    />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-left">{item.name}</span>
                        {item.badge && (
                          <span className="ml-auto bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded-full mr-2">
                            {item.badge}
                          </span>
                        )}
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-gray-400" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-gray-400" />
                        )}
                      </>
                    )}
                  </button>
                ) : (
                  <Link
                    href={item.href}
                    className={`${
                      isActive
                        ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-r-2 border-[var(--color-primary)]'
                        : 'text-[var(--color-text-secondary)] hover:bg-gray-50 hover:text-[var(--color-text-primary)]'
                    } group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors w-full`}
                    title={isCollapsed ? item.name : undefined}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <item.icon
                      className={`${
                        isActive
                          ? 'text-[var(--color-primary)]'
                          : 'text-gray-400 group-hover:text-gray-500'
                      } ${isCollapsed ? 'h-5 w-5' : 'mr-3 h-5 w-5'}`}
                      aria-hidden="true"
                    />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1">{item.name}</span>
                        {item.badge && (
                          <span className="ml-auto bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                )}
              </div>

              {/* Submenu Items */}
              {hasSubmenu && isExpanded && !isCollapsed && (
                <div className="ml-6 space-y-1">
                  {item.submenu!.map((subItem) => {
                    const isSubActive = pathname === subItem.href || pathname.startsWith(subItem.href + '/');
                    const hasSubAccess = !subItem.permission || hasPermission(subItem.permission);
                    
                    if (!hasSubAccess) {
                      return null;
                    }

                    return (
                      <Link
                        key={subItem.name}
                        href={subItem.href}
                        className={`${
                          isSubActive
                            ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-l-2 border-[var(--color-primary)]'
                            : 'text-[var(--color-text-secondary)] hover:bg-gray-50 hover:text-[var(--color-text-primary)]'
                        } group flex items-center px-3 py-2 text-sm font-medium rounded-r-md transition-colors`}
                        aria-current={isSubActive ? 'page' : undefined}
                      >
                        <subItem.icon
                          className={`${
                            isSubActive
                              ? 'text-[var(--color-primary)]'
                              : 'text-gray-400 group-hover:text-gray-500'
                          } mr-3 h-4 w-4`}
                          aria-hidden="true"
                        />
                        <span className="flex-1">{subItem.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {!isCollapsed && (
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary)]/80 rounded-full flex items-center justify-center shadow-sm">
              <span className="text-xs font-medium text-white">
                {user?.full_name?.charAt(0) || 'A'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[var(--color-text-primary)] truncate">
                {user?.full_name || 'Admin User'}
              </p>
              <p className="text-xs text-[var(--color-text-secondary)] truncate">
                {user?.email || 'admin@globemart.com'}
              </p>
              <p className="text-xs text-[var(--color-accent)] font-medium truncate">
                {getDisplayRole()}
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
