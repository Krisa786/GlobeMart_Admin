'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Edit, Trash2, ArrowLeft, Package, Calendar, Tag, DollarSign, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { useSession } from '@/contexts/SessionContext';

interface Product {
  id: string;
  title: string;
  category: string;
  brand?: string;
  short_desc: string;
  long_desc: string;
  price: number;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  stock_quantity: number;
  created_at: string;
  updated_at: string;
  sustainability_badges: string[];
  meta: {
    weight?: string;
    dimensions?: string;
    material?: string;
  };
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { hasPermission } = useSession();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock product data
        setProduct({
          id: id as string,
          title: 'Eco-Friendly Hotel Kettle 1.2L',
          category: 'Kitchen & Dining',
          brand: 'EcoHotel',
          short_desc: 'Energy-efficient stainless steel kettle perfect for hotel rooms and hospitality settings.',
          long_desc: 'This premium eco-friendly kettle features a 1.2L capacity with energy-efficient heating technology. Made from high-quality stainless steel, it provides quick and quiet boiling while maintaining temperature for extended periods. Perfect for hotel rooms, guest houses, and hospitality environments where sustainability and quality are priorities.',
          price: 2999,
          currency: 'INR',
          status: 'published',
          stock_quantity: 45,
          created_at: '2024-01-15T10:00:00Z',
          updated_at: '2024-01-20T14:30:00Z',
          sustainability_badges: ['eco', 'warranty-36m', 'energy-efficient'],
          meta: {
            weight: '1.2',
            dimensions: '25 x 15 x 20',
            material: 'Stainless Steel',
          },
        });
      } catch (error) {
        console.error('Failed to fetch product:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    try {
      // TODO: Implement delete API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      router.push('/admin/catalog/products');
    } catch (error) {
      console.error('Failed to delete product:', error);
    } finally {
      setIsDeleting(false);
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
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-64 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
            <div className="space-y-4">
              <div className="h-32 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-6">
        <div className="text-center">
          <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h2 className="text-heading-2 text-[var(--color-text-primary)] mb-2">
            Product Not Found
          </h2>
          <p className="text-body text-[var(--color-text-secondary)] mb-6">
            The product you're looking for doesn't exist or has been removed.
          </p>
          <Link
            href="/admin/catalog/products"
            className="btn-base bg-[var(--color-primary)] text-white px-6 py-2 hover:bg-[var(--color-primary)]/90"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/catalog/products"
            className="btn-base p-2 border border-gray-300 text-[var(--color-text-primary)] hover:bg-gray-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-heading-2 text-[var(--color-text-primary)]">
              {product.title}
            </h1>
            <p className="text-body text-[var(--color-text-secondary)]">
              Product ID: {product.id}
            </p>
          </div>
        </div>
        
        {hasPermission('products:write') && (
          <div className="flex items-center space-x-3">
            <Link
              href={`/admin/catalog/products/${product.id}/edit`}
              className="btn-base bg-[var(--color-primary)] text-white px-4 py-2 hover:bg-[var(--color-primary)]/90"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Product
            </Link>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="btn-base bg-red-600 text-white px-4 py-2 hover:bg-red-700 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Product Image */}
          <div className="card-base p-6">
            <div className="aspect-w-16 aspect-h-9 bg-gray-200 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <Package className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-[var(--color-text-secondary)]">Product Image</p>
                <p className="text-sm text-[var(--color-text-secondary)]">No image uploaded</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="card-base p-6">
            <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-4">
              Description
            </h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-body font-medium text-[var(--color-text-primary)] mb-2">
                  Short Description
                </h4>
                <p className="text-body text-[var(--color-text-secondary)]">
                  {product.short_desc}
                </p>
              </div>
              <div>
                <h4 className="text-body font-medium text-[var(--color-text-primary)] mb-2">
                  Detailed Description
                </h4>
                <p className="text-body text-[var(--color-text-secondary)]">
                  {product.long_desc}
                </p>
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div className="card-base p-6">
            <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-4">
              Specifications
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {product.meta.weight && (
                <div>
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">Weight:</span>
                  <span className="text-sm text-[var(--color-text-secondary)] ml-2">{product.meta.weight} kg</span>
                </div>
              )}
              {product.meta.dimensions && (
                <div>
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">Dimensions:</span>
                  <span className="text-sm text-[var(--color-text-secondary)] ml-2">{product.meta.dimensions} cm</span>
                </div>
              )}
              {product.meta.material && (
                <div>
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">Material:</span>
                  <span className="text-sm text-[var(--color-text-secondary)] ml-2">{product.meta.material}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status & Actions */}
          <div className="card-base p-6">
            <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-4">
              Status & Actions
            </h3>
            <div className="space-y-4">
              <div>
                <span className="text-sm font-medium text-[var(--color-text-primary)]">Status:</span>
                <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(product.status)}`}>
                  {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
                </span>
              </div>
              <div>
                <span className="text-sm font-medium text-[var(--color-text-primary)]">Stock:</span>
                <span className={`ml-2 text-sm font-medium ${getStockColor(product.stock_quantity)}`}>
                  {product.stock_quantity} units
                </span>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="card-base p-6">
            <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-4">
              Pricing
            </h3>
            <div className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-[var(--color-primary)]" />
              <span className="text-2xl font-bold text-[var(--color-text-primary)]">
                {product.currency} {product.price.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Category & Brand */}
          <div className="card-base p-6">
            <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-4">
              Category & Brand
            </h3>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-[var(--color-text-primary)]">Category:</span>
                <div className="flex items-center mt-1">
                  <Tag className="w-4 h-4 text-[var(--color-text-secondary)] mr-2" />
                  <span className="text-sm text-[var(--color-text-secondary)]">{product.category}</span>
                </div>
              </div>
              {product.brand && (
                <div>
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">Brand:</span>
                  <p className="text-sm text-[var(--color-text-secondary)] mt-1">{product.brand}</p>
                </div>
              )}
            </div>
          </div>

          {/* Sustainability Badges */}
          {product.sustainability_badges.length > 0 && (
            <div className="card-base p-6">
              <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-4">
                Sustainability & Features
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.sustainability_badges.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex px-3 py-1 text-xs font-medium bg-[var(--color-accent)]/20 text-[var(--color-accent)] rounded-full"
                  >
                    {badge.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="card-base p-6">
            <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-4">
              Timestamps
            </h3>
            <div className="space-y-3">
              <div className="flex items-center">
                <Calendar className="w-4 h-4 text-[var(--color-text-secondary)] mr-2" />
                <div>
                  <p className="text-sm font-medium text-[var(--color-text-primary)]">Created</p>
                  <p className="text-sm text-[var(--color-text-secondary)]">
                    {new Date(product.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center">
                <BarChart3 className="w-4 h-4 text-[var(--color-text-secondary)] mr-2" />
                <div>
                  <p className="text-sm font-medium text-[var(--color-text-primary)]">Last Updated</p>
                  <p className="text-sm text-[var(--color-text-secondary)]">
                    {new Date(product.updated_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
