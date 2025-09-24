'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderTree,
  Package,
  Warehouse,
  Image,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useSession } from '@/contexts/SessionContext';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
  badge?: string;
}

const navigation: NavItem[] = [
  { 
    name: 'Overview', 
    href: '/admin/catalog', 
    icon: LayoutDashboard,
    permission: 'products:read'
  },
  { 
    name: 'Categories', 
    href: '/admin/catalog/categories', 
    icon: FolderTree,
    permission: 'products:read'
  },
  { 
    name: 'Products', 
    href: '/admin/catalog/products', 
    icon: Package,
    permission: 'products:read'
  },
  { 
    name: 'Inventory', 
    href: '/admin/catalog/inventory', 
    icon: Warehouse,
    permission: 'products:read'
  },
  { 
    name: 'Media', 
    href: '/admin/catalog/media', 
    icon: Image,
    permission: 'products:read'
  },
];

export function CatalogSidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { hasPermission } = useSession();

  return (
    <aside className={`${
      isCollapsed ? 'w-16' : 'w-64'
    } bg-white border-r border-gray-200 shadow-sm transition-all duration-300 ease-in-out flex flex-col`}>
      {/* Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200 bg-gray-50/50">
        {!isCollapsed && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-[var(--color-primary)] rounded-lg flex items-center justify-center shadow-sm">
              <Package className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                Catalog
              </span>
              <p className="text-xs text-[var(--color-text-secondary)] -mt-0.5">
                Management
              </p>
            </div>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-md hover:bg-gray-200 transition-colors"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4 text-gray-600" />
          ) : (
            <ChevronLeft className="h-4 w-4 text-gray-600" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          
          // Check if user has permission to see this navigation item
          const hasAccess = !item.permission || hasPermission(item.permission);
          
          if (!hasAccess) {
            return null;
          }
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`${
                isActive
                  ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)] border-l-2 border-[var(--color-primary)]'
                  : 'text-[var(--color-text-secondary)] hover:bg-gray-50 hover:text-[var(--color-text-primary)]'
              } group flex items-center px-4 py-2.5 text-sm font-medium rounded-r-md transition-all duration-200 relative`}
              title={isCollapsed ? item.name : undefined}
              aria-current={isActive ? 'page' : undefined}
            >
              {/* Submenu indicator line */}
              {!isCollapsed && (
                <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-6 bg-gray-200 rounded-r-full opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              )}
              
              <item.icon
                className={`${
                  isActive
                    ? 'text-[var(--color-primary)]'
                    : 'text-gray-400 group-hover:text-gray-500'
                } ${isCollapsed ? 'h-4 w-4' : 'mr-3 h-4 w-4'}`}
                aria-hidden="true"
              />
              {!isCollapsed && (
                <>
                  <span className="flex-1 text-sm">{item.name}</span>
                  {item.badge && (
                    <span className="ml-auto bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      {!isCollapsed && (
        <div className="p-3 border-t border-gray-100 bg-gray-50/30">
          <div className="text-xs text-[var(--color-text-secondary)] text-center">
            <p className="font-medium text-[var(--color-text-primary)]">Catalog Tools</p>
            <p className="text-xs opacity-75">Product management suite</p>
          </div>
        </div>
      )}
    </aside>
  );
}
