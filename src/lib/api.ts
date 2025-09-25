/**
 * Robust API Client with 401 Auto-Refresh and Single-Flight Mutex
 * Handles JWT token management, automatic refresh, and request retry logic
 * Updated to work with backend's httpOnly cookie-based authentication
 */

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

export interface ApiError extends Error {
  status?: number;
  response?: Response;
}

class ApiClient {
  private baseUrl: string;
  private refreshPromise: Promise<string> | null = null;
  private isRefreshing = false;

  constructor(baseUrl: string = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') {
    this.baseUrl = baseUrl;
  }

  /**
   * Get access token from localStorage (for backward compatibility)
   * Note: Primary authentication is now handled via httpOnly cookies
   */
  private getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('access_token');
  }

  /**
   * Set access token in localStorage (for backward compatibility)
   * Note: Primary authentication is now handled via httpOnly cookies
   */
  private setAccessToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('access_token', token);
  }

  /**
   * Remove access token from localStorage
   */
  private removeAccessToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('access_token');
  }

  /**
   * Check if we have a valid access token (either in localStorage or cookies)
   * Since we can't read httpOnly cookies, we assume they exist if we have localStorage token
   * or if we're making authenticated requests successfully
   */
  private hasValidToken(): boolean {
    if (typeof window === 'undefined') return false;
    const token = this.getAccessToken();
    return token !== null && token !== undefined && token.length > 0;
  }

  /**
   * Refresh access token using refresh token from httpOnly cookie
   * Implements single-flight pattern to prevent multiple simultaneous refresh requests
   */
  private async refreshAccessToken(): Promise<string> {
    // If already refreshing, return the existing promise
    if (this.isRefreshing && this.refreshPromise) {
      return this.refreshPromise;
    }

    this.isRefreshing = true;
    this.refreshPromise = this.performRefresh();

    try {
      const newToken = await this.refreshPromise;
      return newToken;
    } finally {
      this.isRefreshing = false;
      this.refreshPromise = null;
    }
  }

  /**
   * Perform the actual refresh request
   */
  private async performRefresh(): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        credentials: 'include', // Important for httpOnly cookies
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Refresh failed: ${response.status}`);
      }

      const data: ApiResponse<{ access_token: string }> = await response.json();

      if (!data.success || !data.data?.access_token) {
        throw new Error('Invalid refresh response');
      }

      // Note: Access token is now stored in httpOnly cookie by the backend
      // We still store it in localStorage for backward compatibility
      this.setAccessToken(data.data.access_token);
      return data.data.access_token;
    } catch (error) {
      // Clear tokens on refresh failure
      this.removeAccessToken();
      throw error;
    }
  }

  /**
   * Make authenticated API request with automatic 401 handling
   * Updated to work with backend's httpOnly cookie-based authentication
   */
  async request<T = unknown>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // For cookie-based auth, we don't need to send Authorization header
    // The backend will read tokens from httpOnly cookies
    // We only send Authorization header if we have a localStorage token (for backward compatibility)
    const accessToken = this.getAccessToken();
    if (accessToken) {
      defaultHeaders['Authorization'] = `Bearer ${accessToken}`;
      console.log('🔑 API Client: Sending Authorization header with localStorage token');
    } else {
      console.log('🍪 API Client: Using httpOnly cookies for authentication');
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
      credentials: 'include', // Critical for httpOnly cookies
    };

    try {
      const response = await fetch(url, config);
      
      // Handle 401 Unauthorized - attempt token refresh
      if (response.status === 401) {
        console.log('🔄 API Client: Received 401, attempting token refresh...');
        
        try {
          const newToken = await this.refreshAccessToken();
          
          // Retry the original request with new token
          const retryConfig: RequestInit = {
            ...config,
            headers: {
              ...config.headers,
              'Authorization': `Bearer ${newToken}`,
            },
          };
          
          const retryResponse = await fetch(url, retryConfig);
          
          if (!retryResponse.ok) {
            throw new Error(`Request failed after refresh: ${retryResponse.status}`);
          }
          
          return await retryResponse.json();
        } catch (refreshError) {
          console.error('❌ API Client: Token refresh failed:', refreshError);
          // Refresh failed, clear any stored tokens
          this.removeAccessToken();
          throw new Error('Authentication failed. Please login again.');
        }
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      
      // Handle login response - store access token if present
      if (endpoint === '/auth/login' && data.success && data.data?.access_token) {
        this.setAccessToken(data.data.access_token);
      }
      
      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error occurred');
    }
  }

  /**
   * GET request helper
   */
  async get<T = unknown>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  /**
   * POST request helper
   */
  async post<T = unknown>(endpoint: string, data?: unknown, options: RequestInit = {}): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * PUT request helper
   */
  async put<T = unknown>(endpoint: string, data?: unknown, options: RequestInit = {}): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * DELETE request helper
   */
  async delete<T = unknown>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }

  /**
   * Check if user is authenticated
   * With httpOnly cookies, we can't reliably check authentication status client-side
   * This method checks localStorage as a hint, but the real check happens on the server
   */
  isAuthenticated(): boolean {
    // Check if we have an access token in localStorage as a hint
    // The actual authentication check happens on the server via httpOnly cookies
    const token = this.getAccessToken();
    return token !== null && token !== undefined;
  }

  /**
   * Check if we have any authentication indicators
   * This is more reliable than isAuthenticated() for cookie-based auth
   */
  hasAuthIndicators(): boolean {
    return this.hasValidToken();
  }

  /**
   * Get stored access token
   */
  getToken(): string | null {
    return this.getAccessToken();
  }

  /**
   * Logout and clear tokens
   */
  async logout(): Promise<void> {
    try {
      await this.post('/auth/logout');
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      this.removeAccessToken();
    }
  }

  /**
   * Initialize authentication on page load
   * Tries to refresh tokens first, then checks authentication status
   */
  async initializeAuth(): Promise<boolean> {
    try {
      // If we have a localStorage token, try to refresh it first
      if (this.hasValidToken()) {
        console.log('🔄 API Client: Initializing auth with token refresh...');
        try {
          await this.refreshAccessToken();
          return true;
        } catch (refreshError) {
          console.warn('⚠️ API Client: Token refresh failed during init:', refreshError);
          // Continue to check auth status even if refresh fails
        }
      }

      // Check authentication status
      console.log('🔍 API Client: Checking authentication status...');
      const response = await this.get('/auth/me');
      return response.success;
    } catch (error) {
      console.error('❌ API Client: Auth initialization failed:', error);
      return false;
    }
  }
}

// Create singleton instance
export const apiClient = new ApiClient();
