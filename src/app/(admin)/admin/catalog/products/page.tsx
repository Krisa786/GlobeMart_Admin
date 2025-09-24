'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, Search, Filter, Package, MoreVertical } from 'lucide-react';
import Link from 'next/link';
import { useSession } from '@/contexts/SessionContext';

interface Product {
  id: string;
  title: string;
  category: string;
  brand?: string;
  price: number;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  stock_quantity: number;
  created_at: string;
  updated_at: string;
  sustainability_badges?: string[];
}

export default function ProductsPage() {
  const { hasPermission } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setProducts([
          {
            id: '1',
            title: 'Eco-Friendly Hotel Kettle 1.2L',
            category: 'Kitchen & Dining',
            brand: 'EcoHotel',
            price: 2999,
            currency: 'INR',
            status: 'published',
            stock_quantity: 45,
            created_at: '2024-01-15T10:00:00Z',
            updated_at: '2024-01-20T14:30:00Z',
            sustainability_badges: ['eco', 'warranty-36m']
          },
          {
            id: '2',
            title: 'Premium Cotton Bed Sheets Set',
            category: 'Bedroom & Bathroom',
            brand: 'Luxury Linens',
            price: 4599,
            currency: 'INR',
            status: 'published',
            stock_quantity: 23,
            created_at: '2024-01-16T09:00:00Z',
            updated_at: '2024-01-19T16:45:00Z',
            sustainability_badges: ['organic', 'warranty-24m']
          },
          {
            id: '3',
            title: 'Medical Grade Thermometer',
            category: 'Medical Devices',
            brand: 'MedTech Pro',
            price: 1299,
            currency: 'INR',
            status: 'draft',
            stock_quantity: 0,
            created_at: '2024-01-17T11:00:00Z',
            updated_at: '2024-01-18T13:20:00Z',
            sustainability_badges: ['medical-grade']
          },
          {
            id: '4',
            title: 'Stainless Steel Serving Tray',
            category: 'Kitchen & Dining',
            brand: 'Hotel Pro',
            price: 1899,
            currency: 'INR',
            status: 'published',
            stock_quantity: 67,
            created_at: '2024-01-18T08:00:00Z',
            updated_at: '2024-01-19T10:15:00Z',
            sustainability_badges: ['durable', 'warranty-12m']
          },
          {
            id: '5',
            title: 'Disposable Medical Gloves (Box of 100)',
            category: 'Medical Supplies',
            brand: 'SafeCare',
            price: 299,
            currency: 'INR',
            status: 'archived',
            stock_quantity: 0,
            created_at: '2024-01-19T12:00:00Z',
            updated_at: '2024-01-20T09:30:00Z',
            sustainability_badges: ['disposable']
          },
        ]);
      } catch (error) {
        console.error('Failed to fetch products:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.brand?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || product.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return;
    }
    
    try {
      // TODO: Implement delete API call
      console.log('Deleting product:', productId);
      setProducts(prev => prev.filter(product => product.id !== productId));
    } catch (error) {
      console.error('Failed to delete product:', error);
    }
  };

  const handleToggleStatus = async (productId: string, currentStatus: string) => {
    try {
      // TODO: Implement status toggle API call
      console.log('Toggling status for product:', productId);
      const newStatus = currentStatus === 'published' ? 'draft' : 'published';
      setProducts(prev => prev.map(product => 
        product.id === productId ? { ...product, status: newStatus as any } : product
      ));
    } catch (error) {
      console.error('Failed to toggle product status:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      case 'archived':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStockColor = (quantity: number) => {
    if (quantity === 0) return 'text-red-600';
    if (quantity < 10) return 'text-orange-600';
    return 'text-green-600';
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card-base p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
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
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 mb-4 lg:mb-0">
          <div className="relative mb-4 sm:mb-0">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-base pl-12 w-64"
            />
          </div>
          
          <div className="flex space-x-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-base w-32"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
            
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-base w-40"
            >
              <option value="all">All Categories</option>
              <option value="Kitchen & Dining">Kitchen & Dining</option>
              <option value="Bedroom & Bathroom">Bedroom & Bathroom</option>
              <option value="Medical Devices">Medical Devices</option>
              <option value="Medical Supplies">Medical Supplies</option>
            </select>
          </div>
        </div>
        
        {hasPermission('products:write') && (
          <Link
            href="/admin/catalog/products/new"
            className="btn-base bg-[var(--color-primary)] text-white px-4 py-2 hover:bg-[var(--color-primary)]/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </Link>
        )}
      </div>

      {/* Products List */}
      <div className="card-base">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Stock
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
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="text-[var(--color-text-secondary)]">
                      <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p className="text-lg font-medium mb-2">No products found</p>
                      <p>Try adjusting your search or filter criteria.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                            <Package className="w-6 h-6 text-gray-400" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-[var(--color-text-primary)]">
                            {product.title}
                          </div>
                          {product.brand && (
                            <div className="text-sm text-[var(--color-text-secondary)]">
                              {product.brand}
                            </div>
                          )}
                          {product.sustainability_badges && product.sustainability_badges.length > 0 && (
                            <div className="flex space-x-1 mt-1">
                              {product.sustainability_badges.slice(0, 2).map((badge) => (
                                <span
                                  key={badge}
                                  className="inline-flex px-2 py-0.5 text-xs font-medium bg-[var(--color-accent)]/20 text-[var(--color-accent)] rounded"
                                >
                                  {badge}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-[var(--color-text-primary)]">
                        {product.category}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-[var(--color-text-primary)]">
                        {product.currency} {product.price.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm font-medium ${getStockColor(product.stock_quantity)}`}>
                        {product.stock_quantity}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(product.status)}`}>
                        {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--color-text-secondary)]">
                      {new Date(product.updated_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <Link
                          href={`/admin/catalog/products/${product.id}`}
                          className="text-[var(--color-primary)] hover:text-[var(--color-primary)]/80"
                          aria-label={`View ${product.title}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        {hasPermission('products:write') && (
                          <>
                            <Link
                              href={`/admin/catalog/products/${product.id}/edit`}
                              className="text-[var(--color-primary)] hover:text-[var(--color-primary)]/80"
                              aria-label={`Edit ${product.title}`}
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                            <button
                              onClick={() => handleToggleStatus(product.id, product.status)}
                              className={`${
                                product.status === 'published' 
                                  ? 'text-orange-600 hover:text-orange-800' 
                                  : 'text-green-600 hover:text-green-800'
                              }`}
                              aria-label={product.status === 'published' ? 'Unpublish product' : 'Publish product'}
                            >
                              {product.status === 'published' ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="text-red-600 hover:text-red-800"
                              aria-label={`Delete ${product.title}`}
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
        Showing {filteredProducts.length} of {products.length} products
      </div>
    </div>
  );
}
