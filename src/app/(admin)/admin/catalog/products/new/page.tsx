'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, X, Upload, Plus, Trash2 } from 'lucide-react';
import { useSession } from '@/contexts/SessionContext';

interface ProductFormData {
  title: string;
  category_id: string;
  brand: string;
  short_desc: string;
  long_desc: string;
  price: string;
  currency: string;
  status: 'draft' | 'published';
  sustainability_badges: string[];
  meta: {
    weight?: string;
    dimensions?: string;
    material?: string;
  };
}

export default function NewProductPage() {
  const { hasPermission } = useSession();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<ProductFormData>({
    title: '',
    category_id: '',
    brand: '',
    short_desc: '',
    long_desc: '',
    price: '',
    currency: 'INR',
    status: 'draft',
    sustainability_badges: [],
    meta: {
      weight: '',
      dimensions: '',
      material: '',
    },
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const categories = [
    { id: '1', name: 'Kitchen & Dining' },
    { id: '2', name: 'Bedroom & Bathroom' },
    { id: '3', name: 'Medical Devices' },
    { id: '4', name: 'Medical Supplies' },
    { id: '5', name: 'Cleaning Supplies' },
  ];

  const sustainabilityOptions = [
    'eco',
    'organic',
    'recyclable',
    'biodegradable',
    'energy-efficient',
    'warranty-12m',
    'warranty-24m',
    'warranty-36m',
    'medical-grade',
    'durable',
    'disposable',
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const handleMetaChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      meta: {
        ...prev.meta,
        [field]: value,
      },
    }));
  };

  const handleBadgeToggle = (badge: string) => {
    setFormData(prev => ({
      ...prev,
      sustainability_badges: prev.sustainability_badges.includes(badge)
        ? prev.sustainability_badges.filter(b => b !== badge)
        : [...prev.sustainability_badges, badge],
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Product title is required';
    }

    if (!formData.category_id) {
      newErrors.category_id = 'Category is required';
    }

    if (!formData.price || isNaN(Number(formData.price)) || Number(formData.price) <= 0) {
      newErrors.price = 'Valid price is required';
    }

    if (!formData.short_desc.trim()) {
      newErrors.short_desc = 'Short description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // TODO: Replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('Creating product:', formData);
      
      // Redirect to products list
      router.push('/admin/catalog/products');
    } catch (error) {
      console.error('Failed to create product:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push('/admin/catalog/products');
  };

  if (!hasPermission('products:write')) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h2 className="text-heading-2 text-[var(--color-text-primary)] mb-2">
            Access Denied
          </h2>
          <p className="text-body text-[var(--color-text-secondary)]">
            You don't have permission to create products.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="card-base p-6">
          <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-6">
            Basic Information
          </h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-[var(--color-text-primary)] mb-2">
                Product Title *
              </label>
              <input
                type="text"
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className={`input-base ${errors.title ? 'border-red-500' : ''}`}
                placeholder="Enter product title"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title}</p>
              )}
            </div>

            <div>
              <label htmlFor="category_id" className="block text-sm font-medium text-[var(--color-text-primary)] mb-2">
                Category *
              </label>
              <select
                id="category_id"
                value={formData.category_id}
                onChange={(e) => handleInputChange('category_id', e.target.value)}
                className={`input-base ${errors.category_id ? 'border-red-500' : ''}`}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.category_id && (
                <p className="mt-1 text-sm text-red-600">{errors.category_id}</p>
              )}
            </div>

            <div>
              <label htmlFor="brand" className="block text-sm font-medium text-[var(--color-text-primary)] mb-2">
                Brand
              </label>
              <input
                type="text"
                id="brand"
                value={formData.brand}
                onChange={(e) => handleInputChange('brand', e.target.value)}
                className="input-base"
                placeholder="Enter brand name"
              />
            </div>

            <div>
              <label htmlFor="price" className="block text-sm font-medium text-[var(--color-text-primary)] mb-2">
                Price *
              </label>
              <div className="flex">
                <select
                  value={formData.currency}
                  onChange={(e) => handleInputChange('currency', e.target.value)}
                  className="input-base rounded-r-none border-r-0 w-20"
                >
                  <option value="INR">INR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
                <input
                  type="number"
                  id="price"
                  value={formData.price}
                  onChange={(e) => handleInputChange('price', e.target.value)}
                  className={`input-base rounded-l-none ${errors.price ? 'border-red-500' : ''}`}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              </div>
              {errors.price && (
                <p className="mt-1 text-sm text-red-600">{errors.price}</p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="short_desc" className="block text-sm font-medium text-[var(--color-text-primary)] mb-2">
              Short Description *
            </label>
            <textarea
              id="short_desc"
              value={formData.short_desc}
              onChange={(e) => handleInputChange('short_desc', e.target.value)}
              className={`input-base ${errors.short_desc ? 'border-red-500' : ''}`}
              rows={3}
              placeholder="Brief product description"
            />
            {errors.short_desc && (
              <p className="mt-1 text-sm text-red-600">{errors.short_desc}</p>
            )}
          </div>

          <div className="mt-6">
            <label htmlFor="long_desc" className="block text-sm font-medium text-[var(--color-text-primary)] mb-2">
              Detailed Description
            </label>
            <textarea
              id="long_desc"
              value={formData.long_desc}
              onChange={(e) => handleInputChange('long_desc', e.target.value)}
              className="input-base"
              rows={6}
              placeholder="Detailed product description, features, specifications..."
            />
          </div>
        </div>

        {/* Product Details */}
        <div className="card-base p-6">
          <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-6">
            Product Details
          </h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div>
              <label htmlFor="weight" className="block text-sm font-medium text-[var(--color-text-primary)] mb-2">
                Weight (kg)
              </label>
              <input
                type="text"
                id="weight"
                value={formData.meta.weight}
                onChange={(e) => handleMetaChange('weight', e.target.value)}
                className="input-base"
                placeholder="e.g., 1.5"
              />
            </div>

            <div>
              <label htmlFor="dimensions" className="block text-sm font-medium text-[var(--color-text-primary)] mb-2">
                Dimensions (cm)
              </label>
              <input
                type="text"
                id="dimensions"
                value={formData.meta.dimensions}
                onChange={(e) => handleMetaChange('dimensions', e.target.value)}
                className="input-base"
                placeholder="e.g., 25 x 15 x 10"
              />
            </div>

            <div>
              <label htmlFor="material" className="block text-sm font-medium text-[var(--color-text-primary)] mb-2">
                Material
              </label>
              <input
                type="text"
                id="material"
                value={formData.meta.material}
                onChange={(e) => handleMetaChange('material', e.target.value)}
                className="input-base"
                placeholder="e.g., Stainless Steel"
              />
            </div>
          </div>
        </div>

        {/* Sustainability Badges */}
        <div className="card-base p-6">
          <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-6">
            Sustainability & Features
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {sustainabilityOptions.map((badge) => (
              <label
                key={badge}
                className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                  formData.sustainability_badges.includes(badge)
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input
                  type="checkbox"
                  checked={formData.sustainability_badges.includes(badge)}
                  onChange={() => handleBadgeToggle(badge)}
                  className="sr-only"
                />
                <span className="text-sm font-medium text-[var(--color-text-primary)]">
                  {badge.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Status */}
        <div className="card-base p-6">
          <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-6">
            Publication Status
          </h3>
          
          <div className="flex space-x-4">
            <label className="flex items-center">
              <input
                type="radio"
                value="draft"
                checked={formData.status === 'draft'}
                onChange={(e) => handleInputChange('status', e.target.value)}
                className="mr-2"
              />
              <span className="text-sm font-medium text-[var(--color-text-primary)]">
                Save as Draft
              </span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                value="published"
                checked={formData.status === 'published'}
                onChange={(e) => handleInputChange('status', e.target.value)}
                className="mr-2"
              />
              <span className="text-sm font-medium text-[var(--color-text-primary)]">
                Publish Now
              </span>
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-4">
          <button
            type="button"
            onClick={handleCancel}
            className="btn-base px-6 py-2 border border-gray-300 text-[var(--color-text-primary)] hover:bg-gray-50"
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-base bg-[var(--color-primary)] text-white px-6 py-2 hover:bg-[var(--color-primary)]/90 disabled:opacity-50"
          >
            <Save className="w-4 h-4 mr-2" />
            {isSubmitting ? 'Creating...' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
