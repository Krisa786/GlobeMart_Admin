/**
 * Authentication API client for GlobeMart Admin
 * Handles login, 2FA verification, and session management
 */

export interface LoginRequest {
  email: string;
  password: string;
  two_fa_code?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    user?: {
      uuid: string;
      email: string;
      full_name: string;
      roles: string[];
    };
    access_token?: string;
    expires_in?: number;
    require_2fa?: boolean;
  };
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
}

export interface InviteAcceptanceRequest {
  token: string;
  password: string;
}

export interface InviteAcceptanceResponse {
  success: boolean;
  message: string;
}

export interface InviteValidationResponse {
  success: boolean;
  message: string;
  data?: {
    email?: string;
    name?: string;
  };
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class AuthApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Make authenticated API request
   */
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add Authorization header if we have an access token
    const accessToken = this.getAccessToken();
    if (accessToken) {
      defaultHeaders['Authorization'] = `Bearer ${accessToken}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
      credentials: 'include', // Important for httpOnly cookies
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}`);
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
   * Get access token from localStorage
   */
  private getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('access_token');
  }

  /**
   * Set access token in localStorage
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
   * Login with email and password
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.makeRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    // Store access token if login successful and no 2FA required
    if (response.success && response.data?.access_token && !response.data?.require_2fa) {
      this.setAccessToken(response.data.access_token);
    }

    return response;
  }

  /**
   * Verify 2FA code (TOTP or backup code)
   */
  async verify2FA(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.makeRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    // Store access token if 2FA verification successful
    if (response.success && response.data?.access_token) {
      this.setAccessToken(response.data.access_token);
    }

    return response;
  }

  /**
   * Refresh access token using refresh token from httpOnly cookie
   */
  async refreshToken(): Promise<LoginResponse> {
    const response = await this.makeRequest<LoginResponse>('/auth/refresh', {
      method: 'POST',
    });

    if (response.success && response.data?.access_token) {
      this.setAccessToken(response.data.access_token);
    }

    return response;
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<LoginResponse> {
    return this.makeRequest<LoginResponse>('/auth/me', {
      method: 'GET',
    });
  }

  /**
   * Logout user and revoke tokens
   */
  async logout(): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.makeRequest<{ success: boolean; message: string }>('/auth/logout', {
        method: 'POST',
      });
      
      // Remove access token regardless of response
      this.removeAccessToken();
      
      return response;
    } catch (error) {
      // Remove access token even if logout fails
      this.removeAccessToken();
      throw error;
    }
  }

  /**
   * Check if user is authenticated
   * Note: With httpOnly cookies, we can't check authentication status client-side
   * This method is kept for backward compatibility but always returns true
   * The actual authentication check happens on the server
   */
  isAuthenticated(): boolean {
    // With httpOnly cookies, we can't check authentication status client-side
    // The server will handle authentication via cookies
    return true;
  }

  /**
   * Get stored access token
   */
  getToken(): string | null {
    return this.getAccessToken();
  }

  /**
   * Reset password using reset token
   */
  async resetPassword(request: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    return this.makeRequest<ResetPasswordResponse>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  /**
   * Request password reset email
   */
  async forgotPassword(request: ForgotPasswordRequest): Promise<ForgotPasswordResponse> {
    return this.makeRequest<ForgotPasswordResponse>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  /**
   * Validate invite token
   */
  async validateInviteToken(token: string): Promise<InviteValidationResponse> {
    return this.makeRequest<InviteValidationResponse>(`/auth/invite/validate/${token}`, {
      method: 'GET',
    });
  }

  /**
   * Accept invitation and set password
   */
  async acceptInvite(request: InviteAcceptanceRequest): Promise<InviteAcceptanceResponse> {
    return this.makeRequest<InviteAcceptanceResponse>('/auth/invite/accept', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }
}

// Create singleton instance
export const authApi = new AuthApiClient();
