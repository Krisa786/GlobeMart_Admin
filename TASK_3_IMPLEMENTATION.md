# Task 3 Implementation: Admin Session Layer with JWT/Refresh, RBAC, and API Client

## Overview

This implementation provides a robust authentication and authorization system for the GlobeMart Admin panel with the following key features:

- **Robust API Client** with 401 auto-refresh and single-flight mutex
- **Admin Session Context** with RBAC utilities
- **Role-Based Access Control** (RBAC) for client-side authorization
- **JWT Token Management** with automatic refresh
- **Secure Middleware** with proper token validation

## Architecture

### 1. API Client (`src/lib/api.ts`)

A centralized API client that handles:
- **Automatic 401 handling** with token refresh
- **Single-flight mutex** to prevent multiple simultaneous refresh requests
- **Request/response interceptors** for consistent error handling
- **Token storage management** (localStorage for access tokens, httpOnly cookies for refresh tokens)

**Key Features:**
- Automatic retry on 401 with refreshed token
- Prevents refresh stampede with mutex pattern
- Centralized error handling and logging
- Support for all HTTP methods (GET, POST, PUT, DELETE)

### 2. Authentication Service (`src/lib/auth.service.ts`)

A service layer that provides:
- **Login/2FA verification** with proper token handling
- **Token refresh** using httpOnly cookies
- **User profile management** with `/auth/me` endpoint
- **2FA management** (setup, enable, disable, status)
- **Password reset** functionality

**Key Features:**
- Type-safe API responses
- Comprehensive error handling
- Support for 2FA workflows
- Token lifecycle management

### 3. RBAC Utilities (`src/lib/authz.ts`)

Role-Based Access Control utilities including:
- **Role hierarchy** (USER < ADMIN < SUPERADMIN)
- **Permission system** with granular access control
- **Role-based permission mapping**
- **Utility functions** for common authorization checks

**Available Roles:**
- `USER`: Basic user permissions
- `ADMIN`: Administrative permissions
- `SUPERADMIN`: Full system access

**Available Permissions:**
- `users:read`, `users:write`, `users:delete`
- `products:read`, `products:write`, `products:delete`
- `orders:read`, `orders:write`, `orders:delete`
- `categories:read`, `categories:write`, `categories:delete`
- `suppliers:read`, `suppliers:write`, `suppliers:delete`
- `analytics:read`, `reports:read`
- `settings:read`, `settings:write`
- `2fa:manage`

### 4. Session Context (`src/contexts/SessionContext.tsx`)

Enhanced session management with:
- **User state management** with authentication status
- **RBAC integration** with all authorization utilities
- **Automatic token refresh** on session check
- **Error handling** with user-friendly messages
- **Loading states** for better UX

**Available Hooks:**
- `useSession()`: Main session hook with all utilities
- `useRequireAuth()`: For protected routes
- `useRequireAdmin()`: For admin-only routes
- `useRequireSuperAdmin()`: For super admin routes
- `useRequireRole(role)`: For specific role requirements
- `useRequirePermission(permission)`: For specific permission requirements

### 5. Enhanced UI Components

#### AdminHeader (`src/components/layout/AdminHeader.tsx`)
- **Role-based navigation** in user menu
- **Permission-based menu items** (only show what user can access)
- **User role display** with visual indicators
- **2FA status indication**

#### AdminSidebar (`src/components/layout/AdminSidebar.tsx`)
- **Permission-based navigation** (hide items user can't access)
- **Role hierarchy display** in user profile
- **Collapsible design** with accessibility support

### 6. Middleware (`middleware.ts`)

Enhanced middleware with:
- **JWT token validation** with proper structure checking
- **Token expiration handling**
- **Role-based route protection**
- **Security headers** (CSP, XSS protection, etc.)
- **Unauthorized access handling**

## Usage Examples

### Basic Authentication Check
```tsx
import { useSession } from '@/contexts/SessionContext';

function MyComponent() {
  const { user, isAuthenticated, isLoading } = useSession();
  
  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Please login</div>;
  
  return <div>Welcome, {user?.full_name}!</div>;
}
```

### Role-Based Access Control
```tsx
import { useSession } from '@/contexts/SessionContext';

function AdminPanel() {
  const { hasRole, hasPermission, isAdmin } = useSession();
  
  return (
    <div>
      {hasRole('ADMIN') && <AdminControls />}
      {hasPermission('users:write') && <UserManagement />}
      {isAdmin() && <AdminSettings />}
    </div>
  );
}
```

### Protected Routes
```tsx
import { useRequireAdmin } from '@/contexts/SessionContext';

function AdminOnlyPage() {
  const { user, isAdmin } = useRequireAdmin();
  
  return <div>Admin content for {user?.full_name}</div>;
}
```

### API Calls with Auto-Refresh
```tsx
import { apiClient } from '@/lib/api';

async function fetchUsers() {
  try {
    const response = await apiClient.get('/admin/users');
    return response.data;
  } catch (error) {
    // 401 errors are automatically handled with token refresh
    console.error('Failed to fetch users:', error);
  }
}
```

## Security Features

### Token Management
- **Access tokens** stored in localStorage (client-side)
- **Refresh tokens** stored in httpOnly cookies (server-side)
- **Automatic token refresh** on 401 responses
- **Single-flight mutex** prevents refresh stampede

### Authorization
- **Client-side RBAC** for UI/UX (defense in depth)
- **Server-side validation** still required for API endpoints
- **Role hierarchy** with proper permission inheritance
- **Granular permissions** for fine-grained access control

### Security Headers
- **Content Security Policy** (CSP)
- **X-Frame-Options** (clickjacking protection)
- **X-Content-Type-Options** (MIME sniffing protection)
- **X-XSS-Protection** (XSS protection)
- **Referrer Policy** (privacy protection)

## Error Handling

### Authentication Errors
- **Token expiration**: Automatic refresh attempt
- **Refresh failure**: Redirect to login
- **Invalid tokens**: Clear storage and redirect
- **Network errors**: User-friendly error messages

### Authorization Errors
- **Insufficient permissions**: Redirect to unauthorized page
- **Role mismatch**: Clear error messaging
- **Access denied**: Graceful fallback UI

## Performance Optimizations

### Token Refresh
- **Single-flight pattern** prevents multiple refresh requests
- **Automatic retry** on original request after refresh
- **Efficient storage** with minimal localStorage usage

### UI Updates
- **Optimistic updates** where appropriate
- **Loading states** for better perceived performance
- **Error boundaries** for graceful error handling

## Testing Scenarios

### Authentication Flow
1. **Login with valid credentials** → Success with token storage
2. **Login with 2FA required** → 2FA prompt displayed
3. **Token expiration during navigation** → Automatic refresh
4. **Invalid refresh token** → Redirect to login
5. **Network failure during refresh** → Graceful error handling

### Authorization Flow
1. **Admin user accessing admin routes** → Success
2. **Regular user accessing admin routes** → Redirect to unauthorized
3. **User with insufficient permissions** → Hide restricted UI elements
4. **Role change server-side** → Client updates immediately

### Edge Cases
1. **Multiple simultaneous 401s** → Single refresh request
2. **Token refresh during navigation** → Seamless user experience
3. **Network drops during auth check** → Proper error states
4. **Invalid JWT format** → Graceful fallback

## Integration with Backend

The implementation integrates with the existing backend API endpoints:

- `POST /auth/login` - User authentication
- `POST /auth/refresh` - Token refresh
- `GET /auth/me` - Current user profile
- `POST /auth/logout` - User logout
- `POST /auth/2fa/setup` - 2FA setup
- `POST /auth/2fa/enable` - Enable 2FA
- `POST /auth/2fa/disable` - Disable 2FA
- `GET /auth/2fa/status` - 2FA status

## Future Enhancements

### Planned Features
- **Session timeout** with automatic logout
- **Concurrent session** management
- **Audit logging** for admin actions
- **Advanced permission** inheritance
- **Multi-tenant** support

### Performance Improvements
- **Token caching** strategies
- **Request batching** for multiple API calls
- **Offline support** with service workers
- **Progressive loading** for large datasets

## Conclusion

This implementation provides a robust, secure, and scalable authentication and authorization system for the GlobeMart Admin panel. It follows security best practices, provides excellent user experience, and maintains high performance through intelligent caching and error handling.

The system is designed to be maintainable, testable, and extensible for future requirements while providing immediate value through comprehensive RBAC and seamless token management.
