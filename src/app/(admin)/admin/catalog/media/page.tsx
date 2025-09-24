'use client';

import { useState, useEffect } from 'react';
import { Upload, Search, Filter, Grid, List, Image, File, Trash2, Download, Eye } from 'lucide-react';
import { useSession } from '@/contexts/SessionContext';

interface MediaFile {
  id: string;
  name: string;
  type: 'image' | 'document' | 'video';
  size: number;
  url: string;
  alt_text?: string;
  uploaded_at: string;
  uploaded_by: string;
  product_id?: string;
  category?: string;
}

export default function MediaPage() {
  const { hasPermission } = useSession();
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);

  useEffect(() => {
    const fetchMediaFiles = async () => {
      try {
        // TODO: Replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setMediaFiles([
          {
            id: '1',
            name: 'hotel-kettle-main.jpg',
            type: 'image',
            size: 2048576, // 2MB
            url: '/images/hotel-kettle-main.jpg',
            alt_text: 'Eco-friendly hotel kettle 1.2L',
            uploaded_at: '2024-01-20T14:30:00Z',
            uploaded_by: 'admin@globemart.com',
            product_id: '1',
            category: 'Product Images',
          },
          {
            id: '2',
            name: 'bed-sheets-set.jpg',
            type: 'image',
            size: 1536000, // 1.5MB
            url: '/images/bed-sheets-set.jpg',
            alt_text: 'Premium cotton bed sheets set',
            uploaded_at: '2024-01-19T16:45:00Z',
            uploaded_by: 'admin@globemart.com',
            product_id: '2',
            category: 'Product Images',
          },
          {
            id: '3',
            name: 'thermometer-manual.pdf',
            type: 'document',
            size: 512000, // 512KB
            url: '/documents/thermometer-manual.pdf',
            uploaded_at: '2024-01-18T13:20:00Z',
            uploaded_by: 'admin@globemart.com',
            product_id: '3',
            category: 'Product Manuals',
          },
          {
            id: '4',
            name: 'serving-tray-360.mp4',
            type: 'video',
            size: 8388608, // 8MB
            url: '/videos/serving-tray-360.mp4',
            alt_text: '360-degree view of stainless steel serving tray',
            uploaded_at: '2024-01-17T11:00:00Z',
            uploaded_by: 'admin@globemart.com',
            product_id: '4',
            category: 'Product Videos',
          },
          {
            id: '5',
            name: 'brand-logo.png',
            type: 'image',
            size: 256000, // 256KB
            url: '/images/brand-logo.png',
            alt_text: 'EcoHotel brand logo',
            uploaded_at: '2024-01-16T09:00:00Z',
            uploaded_by: 'admin@globemart.com',
            category: 'Brand Assets',
          },
        ]);
      } catch (error) {
        console.error('Failed to fetch media files:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMediaFiles();
  }, []);

  const filteredFiles = mediaFiles.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         file.alt_text?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || file.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileSelect = (fileId: string) => {
    setSelectedFiles(prev => 
      prev.includes(fileId) 
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const handleDeleteSelected = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedFiles.length} file(s)? This action cannot be undone.`)) {
      return;
    }
    
    try {
      // TODO: Implement delete API call
      console.log('Deleting files:', selectedFiles);
      setMediaFiles(prev => prev.filter(file => !selectedFiles.includes(file.id)));
      setSelectedFiles([]);
    } catch (error) {
      console.error('Failed to delete files:', error);
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    try {
      // TODO: Implement upload API call
      console.log('Uploading files:', files);
      // Simulate upload
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.error('Failed to upload files:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="card-base p-4">
              <div className="animate-pulse">
                <div className="h-32 bg-gray-200 rounded mb-3"></div>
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
              placeholder="Search media files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-base pl-12 w-64"
            />
          </div>
          
          <div className="flex space-x-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="input-base w-32"
            >
              <option value="all">All Types</option>
              <option value="image">Images</option>
              <option value="document">Documents</option>
              <option value="video">Videos</option>
            </select>
            
            <div className="flex border border-gray-300 rounded-md">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-[var(--color-primary)] text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                aria-label="Grid view"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-[var(--color-primary)] text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          {selectedFiles.length > 0 && (
            <button
              onClick={handleDeleteSelected}
              className="btn-base bg-red-600 text-white px-4 py-2 hover:bg-red-700"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete ({selectedFiles.length})
            </button>
          )}
          
          {hasPermission('products:write') && (
            <label className="btn-base bg-[var(--color-primary)] text-white px-4 py-2 hover:bg-[var(--color-primary)]/90 cursor-pointer">
              <Upload className="w-4 h-4 mr-2" />
              Upload Files
              <input
                type="file"
                multiple
                accept="image/*,video/*,.pdf,.doc,.docx"
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>

      {/* Media Files */}
      {filteredFiles.length === 0 ? (
        <div className="card-base p-12 text-center">
          <Image className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-2">
            No media files found
          </h3>
          <p className="text-body text-[var(--color-text-secondary)] mb-6">
            Try adjusting your search or filter criteria, or upload some files to get started.
          </p>
          {hasPermission('products:write') && (
            <label className="btn-base bg-[var(--color-primary)] text-white px-6 py-3 hover:bg-[var(--color-primary)]/90 cursor-pointer">
              <Upload className="w-4 h-4 mr-2" />
              Upload Your First File
              <input
                type="file"
                multiple
                accept="image/*,video/*,.pdf,.doc,.docx"
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredFiles.map((file) => (
            <div
              key={file.id}
              className={`card-base p-4 cursor-pointer transition-all ${
                selectedFiles.includes(file.id) ? 'ring-2 ring-[var(--color-primary)]' : 'hover:shadow-md'
              }`}
              onClick={() => handleFileSelect(file.id)}
            >
              <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                {file.type === 'image' ? (
                  <Image className="w-8 h-8 text-gray-400" />
                ) : file.type === 'video' ? (
                  <File className="w-8 h-8 text-gray-400" />
                ) : (
                  <File className="w-8 h-8 text-gray-400" />
                )}
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-medium text-[var(--color-text-primary)] truncate">
                  {file.name}
                </h4>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {formatFileSize(file.size)}
                </p>
                {file.alt_text && (
                  <p className="text-xs text-[var(--color-text-secondary)] truncate">
                    {file.alt_text}
                  </p>
                )}
                <p className="text-xs text-[var(--color-text-secondary)]">
                  {new Date(file.uploaded_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card-base">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedFiles.length === filteredFiles.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedFiles(filteredFiles.map(f => f.id));
                        } else {
                          setSelectedFiles([]);
                        }
                      }}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                    File
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                    Size
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                    Uploaded
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredFiles.map((file) => (
                  <tr key={file.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedFiles.includes(file.id)}
                        onChange={() => handleFileSelect(file.id)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            {file.type === 'image' ? (
                              <Image className="w-5 h-5 text-gray-400" />
                            ) : file.type === 'video' ? (
                              <File className="w-5 h-5 text-gray-400" />
                            ) : (
                              <File className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-[var(--color-text-primary)]">
                            {file.name}
                          </div>
                          {file.alt_text && (
                            <div className="text-sm text-[var(--color-text-secondary)]">
                              {file.alt_text}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {file.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--color-text-primary)]">
                      {formatFileSize(file.size)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--color-text-secondary)]">
                      {file.category || 'Uncategorized'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--color-text-secondary)]">
                      {new Date(file.uploaded_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button className="text-[var(--color-primary)] hover:text-[var(--color-primary)]/80">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="text-[var(--color-primary)] hover:text-[var(--color-primary)]/80">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="mt-6 text-sm text-[var(--color-text-secondary)]">
        Showing {filteredFiles.length} of {mediaFiles.length} media files
      </div>
    </div>
  );
}
