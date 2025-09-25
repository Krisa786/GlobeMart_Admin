'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

interface PageHeaderProps {
  pathname: string;
  title?: string;
  actions?: React.ReactNode;
}

interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

export function PageHeader({ pathname, title, actions }: PageHeaderProps) {
  const generateBreadcrumbs = (path: string): BreadcrumbItem[] => {
    const segments = path.split('/').filter(Boolean);
    const breadcrumbs: BreadcrumbItem[] = [
      { label: 'Admin', href: '/admin/dashboard' }
    ];

    // Add catalog breadcrumb if we're in catalog section
    if (segments.includes('catalog')) {
      breadcrumbs.push({ label: 'Catalog', href: '/admin/catalog' });
    }

    // Map path segments to readable labels
    const segmentLabels: Record<string, string> = {
      'categories': 'Categories',
      'products': 'Products',
      'inventory': 'Inventory',
      'media': 'Media',
      'new': 'New Product',
    };

    // Build breadcrumbs from segments
    let currentPath = '';
    segments.forEach((segment, index) => {
      currentPath += `/${segment}`;
      
      // Skip admin segment as it's already added
      if (segment === 'admin') return;
      
      // Skip catalog segment as it's already added
      if (segment === 'catalog') return;
      
      const label = segmentLabels[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
      const isLast = index === segments.length - 1;
      
      breadcrumbs.push({
        label,
        href: isLast ? undefined : currentPath,
        current: isLast
      });
    });

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs(pathname);
  
  // Generate page title from breadcrumbs if not provided
  const pageTitle = title || breadcrumbs[breadcrumbs.length - 1]?.label || 'Catalog';

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          {/* Breadcrumbs */}
          <nav className="flex items-center space-x-2 text-sm text-[var(--color-text-secondary)] mb-2" aria-label="Breadcrumb">
            <Link 
              href="/admin/dashboard" 
              className="flex items-center hover:text-[var(--color-primary)] transition-colors"
              aria-label="Go to admin dashboard"
            >
              <Home className="w-4 h-4" />
            </Link>
            
            {breadcrumbs.map((item, index) => (
              <div key={index} className="flex items-center space-x-2">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                {item.href && !item.current ? (
                  <Link 
                    href={item.href}
                    className="hover:text-[var(--color-primary)] transition-colors"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span 
                    className={item.current ? 'text-[var(--color-text-primary)] font-medium' : ''}
                    aria-current={item.current ? 'page' : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </div>
            ))}
          </nav>
          
          {/* Page Title */}
          <h1 className="text-heading-2 text-[var(--color-text-primary)]">
            {pageTitle}
          </h1>
        </div>
        
        {/* Actions */}
        {actions && (
          <div className="flex items-center space-x-3">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
