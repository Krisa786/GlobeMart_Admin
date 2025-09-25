'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, AlertTriangle, Package, TrendingUp, TrendingDown } from 'lucide-react';
import { useSession } from '@/contexts/SessionContext';

interface InventoryItem {
  id: string;
  product_name: string;
  sku: string;
  category: string;
  current_stock: number;
  min_stock: number;
  max_stock: number;
  reorder_point: number;
  last_updated: string;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
}

export default function InventoryPage() {
  const { hasPermission } = useSession();
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setInventoryItems([
          {
            id: '1',
            product_name: 'Eco-Friendly Hotel Kettle 1.2L',
            sku: 'KET-001-ECO',
            category: 'Kitchen & Dining',
            current_stock: 45,
            min_stock: 10,
            max_stock: 100,
            reorder_point: 15,
            last_updated: '2024-01-20T14:30:00Z',
            status: 'in_stock',
          },
          {
            id: '2',
            product_name: 'Premium Cotton Bed Sheets Set',
            sku: 'BED-002-PRE',
            category: 'Bedroom & Bathroom',
            current_stock: 23,
            min_stock: 5,
            max_stock: 50,
            reorder_point: 8,
            last_updated: '2024-01-19T16:45:00Z',
            status: 'in_stock',
          },
          {
            id: '3',
            product_name: 'Medical Grade Thermometer',
            sku: 'MED-003-THER',
            category: 'Medical Devices',
            current_stock: 0,
            min_stock: 5,
            max_stock: 25,
            reorder_point: 8,
            last_updated: '2024-01-18T13:20:00Z',
            status: 'out_of_stock',
          },
          {
            id: '4',
            product_name: 'Stainless Steel Serving Tray',
            sku: 'TRA-004-SS',
            category: 'Kitchen & Dining',
            current_stock: 67,
            min_stock: 10,
            max_stock: 80,
            reorder_point: 15,
            last_updated: '2024-01-19T10:15:00Z',
            status: 'in_stock',
          },
          {
            id: '5',
            product_name: 'Disposable Medical Gloves (Box of 100)',
            sku: 'GLO-005-DIS',
            category: 'Medical Supplies',
            current_stock: 3,
            min_stock: 20,
            max_stock: 200,
            reorder_point: 30,
            last_updated: '2024-01-20T09:30:00Z',
            status: 'low_stock',
          },
        ]);
      } catch (error) {
        console.error('Failed to fetch inventory:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInventory();
  }, []);

  const filteredItems = inventoryItems.filter(item => {
    const matchesSearch = item.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_stock':
        return 'bg-green-100 text-green-800';
      case 'low_stock':
        return 'bg-orange-100 text-orange-800';
      case 'out_of_stock':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStockColor = (current: number, min: number) => {
    if (current === 0) return 'text-red-600';
    if (current <= min) return 'text-orange-600';
    return 'text-green-600';
  };

  const lowStockCount = inventoryItems.filter(item => item.status === 'low_stock').length;
  const outOfStockCount = inventoryItems.filter(item => item.status === 'out_of_stock').length;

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
              placeholder="Search inventory..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-base pl-12 w-64"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-base w-40"
          >
            <option value="all">All Status</option>
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Inventory Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card-base p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <Package className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-[var(--color-text-secondary)]">Total Items</p>
              <p className="text-2xl font-semibold text-[var(--color-text-primary)]">
                {inventoryItems.length}
              </p>
            </div>
          </div>
        </div>

        <div className="card-base p-6">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-[var(--color-text-secondary)]">Low Stock</p>
              <p className="text-2xl font-semibold text-[var(--color-text-primary)]">
                {lowStockCount}
              </p>
            </div>
          </div>
        </div>

        <div className="card-base p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-lg">
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-[var(--color-text-secondary)]">Out of Stock</p>
              <p className="text-2xl font-semibold text-[var(--color-text-primary)]">
                {outOfStockCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Inventory List */}
      <div className="card-base">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  SKU
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Current Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Min/Max
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Reorder Point
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                  Last Updated
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="text-[var(--color-text-secondary)]">
                      <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p className="text-lg font-medium mb-2">No inventory items found</p>
                      <p>Try adjusting your search or filter criteria.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-[var(--color-primary)]/10 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-[var(--color-primary)]" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-[var(--color-text-primary)]">
                            {item.product_name}
                          </div>
                          <div className="text-sm text-[var(--color-text-secondary)]">
                            {item.category}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-mono text-[var(--color-text-primary)]">
                        {item.sku}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm font-medium ${getStockColor(item.current_stock, item.min_stock)}`}>
                        {item.current_stock}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-[var(--color-text-primary)]">
                        {item.min_stock} / {item.max_stock}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-[var(--color-text-primary)]">
                        {item.reorder_point}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(item.status)}`}>
                        {item.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--color-text-secondary)]">
                      {new Date(item.last_updated).toLocaleDateString()}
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
        Showing {filteredItems.length} of {inventoryItems.length} inventory items
      </div>
    </div>
  );
}
