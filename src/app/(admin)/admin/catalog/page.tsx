'use client';

import { useState, useEffect } from 'react';
import { Plus, Package, FolderTree, Warehouse, Image, TrendingUp, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useSession } from '@/contexts/SessionContext';

interface CatalogStats {
  totalProducts: number;
  totalCategories: number;
  lowStockItems: number;
  totalMedia: number;
  recentProducts: number;
  pendingReviews: number;
}

export default function CatalogOverview() {
  const { hasPermission } = useSession();
  const [stats, setStats] = useState<CatalogStats>({
    totalProducts: 0,
    totalCategories: 0,
    lowStockItems: 0,
    totalMedia: 0,
    recentProducts: 0,
    pendingReviews: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate API call to fetch catalog stats
    const fetchStats = async () => {
      try {
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setStats({
          totalProducts: 1247,
          totalCategories: 23,
          lowStockItems: 8,
          totalMedia: 3456,
          recentProducts: 12,
          pendingReviews: 3,
        });
      } catch (error) {
        console.error('Failed to fetch catalog stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      href: '/admin/catalog/products',
      color: 'bg-blue-500',
      permission: 'products:read'
    },
    {
      title: 'Categories',
      value: stats.totalCategories,
      icon: FolderTree,
      href: '/admin/catalog/categories',
      color: 'bg-green-500',
      permission: 'products:read'
    },
    {
      title: 'Low Stock Items',
      value: stats.lowStockItems,
      icon: AlertCircle,
      href: '/admin/catalog/inventory',
      color: 'bg-orange-500',
      permission: 'products:read'
    },
    {
      title: 'Media Files',
      value: stats.totalMedia,
      icon: Image,
      href: '/admin/catalog/media',
      color: 'bg-purple-500',
      permission: 'products:read'
    },
  ];

  const quickActions = [
    {
      title: 'Add New Product',
      description: 'Create a new product in your catalog',
      icon: Plus,
      href: '/admin/catalog/products/new',
      permission: 'products:write'
    },
    {
      title: 'Manage Categories',
      description: 'Organize your product categories',
      icon: FolderTree,
      href: '/admin/catalog/categories',
      permission: 'products:read'
    },
    {
      title: 'Inventory Overview',
      description: 'Check stock levels and manage inventory',
      icon: Warehouse,
      href: '/admin/catalog/inventory',
      permission: 'products:read'
    },
    {
      title: 'Media Library',
      description: 'Upload and organize product images',
      icon: Image,
      href: '/admin/catalog/media',
      permission: 'products:read'
    },
  ];

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card-base p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Welcome Section */}
      <div className="mb-8">
        <h2 className="text-heading-3 text-[var(--color-text-primary)] mb-2">
          Welcome to Catalog Management
        </h2>
        <p className="text-body text-[var(--color-text-secondary)]">
          Manage your product catalog, categories, inventory, and media files from this central dashboard.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card) => {
          if (!hasPermission(card.permission)) return null;
          
          return (
            <Link
              key={card.title}
              href={card.href}
              className="card-base p-6 hover:shadow-md transition-shadow group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-body-sm text-[var(--color-text-secondary)] mb-1">
                    {card.title}
                  </p>
                  <p className="text-2xl font-semibold text-[var(--color-text-primary)]">
                    {card.value.toLocaleString()}
                  </p>
                </div>
                <div className={`${card.color} p-3 rounded-lg group-hover:scale-110 transition-transform`}>
                  <card.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action) => {
            if (!hasPermission(action.permission)) return null;
            
            return (
              <Link
                key={action.title}
                href={action.href}
                className="card-base p-6 hover:shadow-md transition-shadow group"
              >
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-[var(--color-primary)]/10 rounded-lg group-hover:bg-[var(--color-primary)]/20 transition-colors">
                    <action.icon className="w-6 h-6 text-[var(--color-primary)]" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-body font-medium text-[var(--color-text-primary)] mb-1">
                      {action.title}
                    </h4>
                    <p className="text-body-sm text-[var(--color-text-secondary)]">
                      {action.description}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card-base p-6">
        <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-4">
          Recent Activity
        </h3>
        <div className="space-y-4">
          <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1">
              <p className="text-body font-medium text-[var(--color-text-primary)]">
                {stats.recentProducts} new products added this week
              </p>
              <p className="text-body-sm text-[var(--color-text-secondary)]">
                Last updated 2 hours ago
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 p-4 bg-orange-50 rounded-lg">
            <div className="p-2 bg-orange-100 rounded-lg">
              <AlertCircle className="w-5 h-5 text-orange-600" />
            </div>
            <div className="flex-1">
              <p className="text-body font-medium text-[var(--color-text-primary)]">
                {stats.pendingReviews} products pending review
              </p>
              <p className="text-body-sm text-[var(--color-text-secondary)]">
                Requires your attention
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
