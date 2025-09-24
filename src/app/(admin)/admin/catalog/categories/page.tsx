'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, MoreVertical, Search, Filter, FolderTree, Package } from 'lucide-react';
import Link from 'next/link';
import { useSession } from '@/contexts/SessionContext';

interface Category {
  id: string;
  name: string;
  parent_id?: string;
  is_active: boolean;
  product_count: number;
  created_at: string;
  updated_at: string;
}

export default function CategoriesPage() {
  const { hasPermission } = useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showInactive, setShowInactive] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setCategories([
          {
            id: '1',
            name: 'Hospitality Supplies',
            is_active: true,
            product_count: 156,
            created_at: '2024-01-15T10:00:00Z',
            updated_at: '2024-01-20T14:30:00Z',
          },
          {
            id: '2',
            name: 'Healthcare Equipment',
            is_active: true,
            product_count: 89,
            created_at: '2024-01-16T09:00:00Z',
            updated_at: '2024-01-19T16:45:00Z',
          },
          {
            id: '3',
            name: 'Kitchen & Dining',
            parent_id: '1',
            is_active: true,
            product_count: 67,
            created_at: '2024-01-17T11:00:00Z',
            updated_at: '2024-01-18T13:20:00Z',
          },
          {
            id: '4',
            name: 'Bedroom & Bathroom',
            parent_id: '1',
            is_active: true,
            product_count: 45,
            created_at: '2024-01-18T08:00:00Z',
            updated_at: '2024-01-19T10:15:00Z',
          },
          {
            id: '5',
            name: 'Medical Devices',
            parent_id: '2',
            is_active: false,
            product_count: 23,
            created_at: '2024-01-19T12:00:00Z',
            updated_at: '2024-01-20T09:30:00Z',
          },
        ]);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const filteredCategories = categories.filter(category => {
    const matchesSearch = category.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = showInactive || category.is_active;
    return matchesSearch && matchesStatus;
  });

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
      return;
    }
    
    try {
      // TODO: Implement delete API call
      console.log('Deleting category:', categoryId);
      setCategories(prev => prev.filter(cat => cat.id !== categoryId));
    } catch (error) {
      console.error('Failed to delete category:', error);
    }
  };

  const handleToggleStatus = async (categoryId: string, currentStatus: boolean) => {
    try {
      // TODO: Implement status toggle API call
      console.log('Toggling status for category:', categoryId);
      setCategories(prev => prev.map(cat => 
        cat.id === categoryId ? { ...cat, is_active: !currentStatus } : cat
      ));
    } catch (error) {
      console.error('Failed to toggle category status:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card-base p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex items-center space-x-4 mb-4 sm:mb-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-base pl-12 w-64"
            />
          </div>
          <button
            onClick={() => setShowInactive(!showInactive)}
            className={`btn-base px-4 py-2 border ${
              showInactive 
                ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' 
                : 'bg-white text-[var(--color-text-primary)] border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Filter className="w-4 h-4 mr-2" />
            Show Inactive
          </button>
        </div>
        
        {hasPermission('products:write') && (
          <Link
            href="/admin/catalog/categories/new"
            className="btn-base bg-[var(--color-primary)] text-white px-4 py-2 hover:bg-[var(--color-primary)]/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Category
          </Link>
        )}
      </div>

      {/* Categories List */}
      <div className="card-base">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Products
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Last Updated
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="text-[var(--color-text-secondary)]">
                      <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p className="text-lg font-medium mb-2">No categories found</p>
                      <p>Try adjusting your search or filter criteria.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCategories.map((category) => (
                  <tr key={category.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-[var(--color-primary)]/10 rounded-lg flex items-center justify-center">
                            <FolderTree className="w-5 h-5 text-[var(--color-primary)]" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-[var(--color-text-primary)]">
                            {category.name}
                          </div>
                          {category.parent_id && (
                            <div className="text-sm text-[var(--color-text-secondary)]">
                              Subcategory
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-[var(--color-text-primary)]">
                        {category.product_count}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        category.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {category.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--color-text-secondary)]">
                      {new Date(category.updated_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        {hasPermission('products:write') && (
                          <>
                            <Link
                              href={`/admin/catalog/categories/${category.id}/edit`}
                              className="text-[var(--color-primary)] hover:text-[var(--color-primary)]/80"
                              aria-label={`Edit ${category.name}`}
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                            <button
                              onClick={() => handleToggleStatus(category.id, category.is_active)}
                              className={`${
                                category.is_active 
                                  ? 'text-orange-600 hover:text-orange-800' 
                                  : 'text-green-600 hover:text-green-800'
                              }`}
                              aria-label={category.is_active ? 'Deactivate category' : 'Activate category'}
                            >
                              {category.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(category.id)}
                              className="text-red-600 hover:text-red-800"
                              aria-label={`Delete ${category.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary */}
      <div className="mt-6 text-sm text-[var(--color-text-secondary)]">
        Showing {filteredCategories.length} of {categories.length} categories
      </div>
    </div>
  );
}
