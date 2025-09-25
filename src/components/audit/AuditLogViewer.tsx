'use client';

import { useState, useEffect, useCallback } from 'react';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Pagination } from '@/components/ui/Pagination';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { AuditApiService, AuditLog, AuditLogFilters } from '@/lib/api/audit';
import { RefreshCwIcon, FilterIcon, CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AuditLogViewer() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
    hasNextPage: false,
    hasPrevPage: false,
    limit: 50,
  });
  const [sortKey, setSortKey] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState<AuditLogFilters>({
    page: 1,
    limit: 50,
  });

  const fetchAuditLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await AuditApiService.getAuditLogs(filters);
      
      if (response.success && response.data) {
        setAuditLogs(response.data.auditLogs);
        setPagination(response.data.pagination);
      } else {
        setError('Failed to fetch audit logs');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleSort = (key: string, direction: 'asc' | 'desc') => {
    setSortKey(key);
    setSortDirection(direction);
    // Note: Backend doesn't support sorting yet, so we'll do client-side sorting
    // In a real implementation, you'd pass sort parameters to the API
  };

  const handleRefresh = () => {
    fetchAuditLogs();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatAction = (action: string) => {
    // Convert action to a more readable format
    return action
      .replace(/_/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase());
  };

  const getActionBadgeColor = (action: string) => {
    if (action.includes('SUCCESS') || action.includes('LOGIN')) {
      return 'bg-green-100 text-green-800';
    }
    if (action.includes('FAIL') || action.includes('ERROR')) {
      return 'bg-red-100 text-red-800';
    }
    if (action.includes('ADMIN')) {
      return 'bg-blue-100 text-blue-800';
    }
    return 'bg-gray-100 text-gray-800';
  };

  const columns: Column<AuditLog>[] = [
    {
      key: 'created_at',
      label: 'Date & Time',
      sortable: true,
      render: (value) => (
        <span className="text-body-sm font-mono">
          {formatDate(value)}
        </span>
      ),
    },
    {
      key: 'actor',
      label: 'Actor',
      render: (_, row) => {
        if (row.actor) {
          return (
            <div>
              <div className="font-medium text-[var(--color-text-primary)]">
                {row.actor.full_name || 'Unknown User'}
              </div>
              <div className="text-body-sm text-[var(--color-text-secondary)]">
                {row.actor.email}
              </div>
            </div>
          );
        }
        return (
          <span className="text-body-sm text-[var(--color-text-secondary)]">
            System
          </span>
        );
      },
    },
    {
      key: 'action',
      label: 'Action',
      sortable: true,
      render: (value) => (
        <span
          className={cn(
            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
            getActionBadgeColor(value)
          )}
        >
          {formatAction(value)}
        </span>
      ),
    },
    {
      key: 'resource_type',
      label: 'Resource',
      render: (value, row) => {
        if (!value) return <span className="text-body-sm text-[var(--color-text-secondary)]">-</span>;
        return (
          <div>
            <div className="font-medium text-[var(--color-text-primary)]">
              {value}
            </div>
            {row.resource_id && (
              <div className="text-body-sm text-[var(--color-text-secondary)]">
                ID: {row.resource_id}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'ip_address',
      label: 'IP Address',
      render: (value) => (
        <span className="text-body-sm font-mono">
          {value || '-'}
        </span>
      ),
    },
  ];

  if (error) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="text-[var(--color-error)] mb-4">
            <svg
              className="mx-auto h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="text-heading-3 text-[var(--color-text-primary)] mb-2">
            Error Loading Audit Logs
          </h3>
          <p className="text-body-sm text-[var(--color-text-secondary)] mb-4">
            {error}
          </p>
          <Button onClick={handleRefresh} variant="outline">
            <RefreshCwIcon className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            disabled={loading}
          >
            <RefreshCwIcon className={cn('w-4 h-4 mr-2', loading && 'animate-spin')} />
            Refresh
          </Button>
          
          <div className="text-body-sm text-[var(--color-text-secondary)]">
            {pagination.totalRecords} total records
          </div>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={auditLogs}
        columns={columns}
        loading={loading}
        emptyMessage="No audit logs found"
        onSort={handleSort}
        sortKey={sortKey}
        sortDirection={sortDirection}
      />

      {/* Pagination */}
      {!loading && auditLogs.length > 0 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalRecords={pagination.totalRecords}
          limit={pagination.limit}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
