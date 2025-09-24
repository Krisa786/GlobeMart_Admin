/**
 * Authentication Service
 * Handles login, 2FA verification, refresh, and session management
 */

import { apiClient, type ApiResponse } from './api';

export interface User {
  uuid: string;
  email: string;
  full_name: string;
  roles: string[];
  permissions?: string[];
  is_2fa_enabled?: boolean;
  last_login?: string;
  created_at?: string;
  updated_at?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  two_fa_code?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    user?: User;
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

export interface TwoFAStatusResponse {
  success: boolean;
  data?: {
    is_enabled: boolean;
    backup_codes_count?: number;
  };
}

export interface TwoFASetupResponse {
  success: boolean;
  data?: {
    qr_code: string;
    secret: string;
    backup_codes: string[];
  };
}

export interface TwoFAEnableRequest {
  code: string;
}

export interface TwoFADisableRequest {
  password: string;
  code: string;
}

class AuthService {
  /**
   * Login with email and password
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse['data']>('/auth/login', credentials);
    
    // Store access token if login successful and no 2FA required
    if (response.success && response.data?.access_token && !response.data?.require_2fa) {
      // Token is automatically stored by apiClient
    }

    return {
      success: response.success,
      message: response.message,
      data: response.data,
    };
  }

  /**
   * Verify 2FA code (TOTP or backup code)
   */
  async verify2FA(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse['data']>('/auth/login', credentials);
    
    // Store access token if 2FA verification successful
    if (response.success && response.data?.access_token) {
      // Token is automatically stored by apiClient
    }

    return {
      success: response.success,
      message: response.message,
      data: response.data,
    };
  }

  /**
   * Refresh access token using refresh token from httpOnly cookie
   */
  async refreshToken(): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse['data']>('/auth/refresh');
    
    if (response.success && response.data?.access_token) {
      // Token is automatically stored by apiClient
    }

    return {
      success: response.success,
      message: response.message,
      data: response.data,
    };
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<ApiResponse<{ user: User }>> {
    return apiClient.get<{ user: User }>('/auth/me');
  }

  /**
   * Logout user and revoke tokens
   */
  async logout(): Promise<{ success: boolean; message: string }> {
    await apiClient.logout();
    return { success: true, message: 'Logged out successfully' };
  }

  /**
   * Check if user is authenticated
   * Note: With httpOnly cookies, we can't reliably check authentication status client-side
   * This method checks localStorage as a hint, but the real check happens on the server
   */
  isAuthenticated(): boolean {
    // Check localStorage as a hint for authentication status
    // The actual authentication check happens on the server via httpOnly cookies
    return apiClient.isAuthenticated();
  }

  /**
   * Get stored access token
   */
  getToken(): string | null {
    return apiClient.getToken();
  }

  /**
   * Reset password using reset token
   */
  async resetPassword(request: ResetPasswordRequest): Promise<ApiResponse> {
    return apiClient.post('/auth/reset-password', request);
  }

  /**
   * Request password reset email
   */
  async forgotPassword(request: ForgotPasswordRequest): Promise<ApiResponse> {
    return apiClient.post('/auth/forgot-password', request);
  }

  /**
   * Get 2FA status for current user
   */
  async get2FAStatus(): Promise<TwoFAStatusResponse> {
    return apiClient.get<TwoFAStatusResponse['data']>('/auth/2fa/status');
  }

  /**
   * Setup 2FA for current user
   */
  async setup2FA(): Promise<TwoFASetupResponse> {
    return apiClient.post<TwoFASetupResponse['data']>('/auth/2fa/setup');
  }

  /**
   * Enable 2FA for current user
   */
  async enable2FA(request: TwoFAEnableRequest): Promise<ApiResponse> {
    return apiClient.post('/auth/2fa/enable', request);
  }

  /**
   * Disable 2FA for current user
   */
  async disable2FA(request: TwoFADisableRequest): Promise<ApiResponse> {
    return apiClient.post('/auth/2fa/disable', request);
  }

  /**
   * Test email functionality (development only)
   */
  async testEmail(email: string, type: 'reset' | 'welcome' | 'verify' = 'reset'): Promise<ApiResponse> {
    return apiClient.post('/auth/test-email', { email, type });
  }
}

// Create singleton instance
export const authService = new AuthService();
