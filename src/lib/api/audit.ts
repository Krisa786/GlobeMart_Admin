import { apiClient, ApiResponse } from '../api';

export interface AuditLog {
  id: number;
  actor_user_id: number | null;
  action: string;
  resource_type: string | null;
  resource_id: string | null;
  request_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  meta_json: any;
  created_at: string;
  updated_at: string;
  actor?: {
    id: number;
    uuid: string;
    email: string;
    full_name: string;
  };
}

export interface AuditLogFilters {
  page?: number;
  limit?: number;
  action?: string;
  actor_user_id?: number;
  start_date?: string;
  end_date?: string;
}

export interface AuditLogResponse {
  auditLogs: AuditLog[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    limit: number;
  };
}

export class AuditApiService {
  /**
   * Fetch audit logs with pagination and filtering
   */
  static async getAuditLogs(filters: AuditLogFilters = {}): Promise<ApiResponse<AuditLogResponse>> {
    const params = new URLSearchParams();
    
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.action) params.append('action', filters.action);
    if (filters.actor_user_id) params.append('actor_user_id', filters.actor_user_id.toString());
    if (filters.start_date) params.append('start_date', filters.start_date);
    if (filters.end_date) params.append('end_date', filters.end_date);

    const queryString = params.toString();
    const endpoint = `/admin/audit-logs${queryString ? `?${queryString}` : ''}`;
    
    return apiClient.get<AuditLogResponse>(endpoint);
  }
}
