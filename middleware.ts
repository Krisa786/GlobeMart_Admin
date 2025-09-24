import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * JWT Token validation utility
 * In a production environment, you would use a proper JWT library like jsonwebtoken
 */
function validateJWT(token: string): { valid: boolean; payload?: any; error?: string } {
  try {
    // Basic JWT structure validation
    const parts = token.split('.');
    if (parts.length !== 3) {
      return { valid: false, error: 'Invalid JWT format' };
    }

    // Decode the payload (base64url)
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    
    // Check expiration
    if (payload.exp && payload.exp < Date.now() / 1000) {
      return { valid: false, error: 'Token expired' };
    }

    // Check if token has required fields
    if (!payload.sub || !payload.roles) {
      return { valid: false, error: 'Invalid token payload' };
    }

    return { valid: true, payload };
  } catch (error) {
    return { valid: false, error: 'Token validation failed' };
  }
}

 /**
 * Check if user has admin role
 */
function hasAdminRole(roles: string[]): boolean {
  return roles.includes('ADMIN') || roles.includes('SUPERADMIN');
}

/**
 * Check if user has specific permission
 */
function hasPermission(roles: string[], permission: string): boolean {
  // Basic permission mapping - in production this would be more sophisticated
  const rolePermissions: Record<string, string[]> = {
    'SUPERADMIN': ['*'], // Super admin has all permissions
    'ADMIN': [
      'users:read', 'users:write',
      'products:read', 'products:write',
      'orders:read', 'orders:write',
      'analytics:read',
      'reports:read',
      'settings:read', 'settings:write',
      '2fa:manage'
    ]
  };

  // Super admin has all permissions
  if (roles.includes('SUPERADMIN')) {
    return true;
  }

  // Check if any role has the required permission
  return roles.some(role => {
    const permissions = rolePermissions[role] || [];
    return permissions.includes(permission) || permissions.includes('*');
  });
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Security headers
  const response = NextResponse.next();
  
  // Content Security Policy
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' https:; connect-src 'self'; frame-ancestors 'none';"
  );
  
  // Prevent clickjacking
  response.headers.set('X-Frame-Options', 'DENY');
  
  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff');
  
  // XSS Protection
  response.headers.set('X-XSS-Protection', '1; mode=block');
  
  // Referrer Policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Permissions Policy
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), interest-cohort=()'
  );

  // Route protection for admin protected routes
  if (pathname.startsWith('/admin/') && 
      !pathname.startsWith('/admin/login') && 
      !pathname.startsWith('/admin/2fa') &&
      !pathname.startsWith('/admin/reset-password') &&
      !pathname.startsWith('/admin/unauthorized') &&
      !pathname.startsWith('/admin/invite')) {
    
    // Check for tokens in cookies
    const refreshToken = request.cookies.get('refresh_token');
    const accessToken = request.cookies.get('access_token');
    
    // If no tokens are present, redirect to login with next param for deep-link protection
    if (!refreshToken && !accessToken) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
    
    // If we have an access token, validate it
    if (accessToken) {
      const validation = validateJWT(accessToken.value);
      
      if (!validation.valid) {
        // Token is invalid, but if we have a refresh token, let the client handle the refresh
        if (refreshToken) {
          // Allow the request to proceed and let client-side code handle token refresh
          return response;
        } else {
          // No refresh token, redirect to login
          const loginUrl = new URL('/admin/login', request.url);
          loginUrl.searchParams.set('next', pathname);
          return NextResponse.redirect(loginUrl);
        }
      }
      
      // Check if user has admin role
      const payload = validation.payload;
      if (!payload.roles || !hasAdminRole(payload.roles)) {
        return NextResponse.redirect(new URL('/admin/unauthorized', request.url));
      }
    }
    
    // If we only have refresh token, let the client handle the refresh
    // This is a common pattern where the middleware allows the request
    // and the client-side code handles token refresh
    // Also allow requests to proceed if we have any token (even if expired)
    // The client-side authentication will handle the actual validation
  }

  // Special handling for 404 pages - allow them to be accessed without authentication
  // The 404 page itself will handle showing appropriate content based on auth state
  if (pathname === '/404' || pathname === '/not-found') {
    return response;
  }

  // Special handling for unauthorized page
  if (pathname === '/admin/unauthorized') {
    // Allow access to unauthorized page
    return response;
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
