/**
 * Role-Based Access Control (RBAC) Utilities
 * Client-side authorization helpers for role and permission checking
 */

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

// Define role hierarchy (higher number = more permissions)
export const ROLE_HIERARCHY: Record<string, number> = {
  'USER': 1,
  'ADMIN': 2,
  'SUPERADMIN': 3,
  'SUPER_ADMIN': 3, // Alternative naming
};

// Define common permissions
export const PERMISSIONS = {
  // User management
  'users:read': 'users:read',
  'users:write': 'users:write',
  'users:delete': 'users:delete',
  
  // Product management
  'products:read': 'products:read',
  'products:write': 'products:write',
  'products:delete': 'products:delete',
  
  // Order management
  'orders:read': 'orders:read',
  'orders:write': 'orders:write',
  'orders:delete': 'orders:delete',
  
  // Category management
  'categories:read': 'categories:read',
  'categories:write': 'categories:write',
  'categories:delete': 'categories:delete',
  
  // Supplier management
  'suppliers:read': 'suppliers:read',
  'suppliers:write': 'suppliers:write',
  'suppliers:delete': 'suppliers:delete',
  
  // Analytics and reports
  'analytics:read': 'analytics:read',
  'reports:read': 'reports:read',
  
  // System settings
  'settings:read': 'settings:read',
  'settings:write': 'settings:write',
  
  // 2FA management
  '2fa:manage': '2fa:manage',
} as const;

// Define role-based permission mappings
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  'USER': [
    PERMISSIONS['products:read'],
    PERMISSIONS['orders:read'],
  ],
  'ADMIN': [
    PERMISSIONS['users:read'],
    PERMISSIONS['users:write'],
    PERMISSIONS['products:read'],
    PERMISSIONS['products:write'],
    PERMISSIONS['orders:read'],
    PERMISSIONS['orders:write'],
    PERMISSIONS['categories:read'],
    PERMISSIONS['categories:write'],
    PERMISSIONS['suppliers:read'],
    PERMISSIONS['suppliers:write'],
    PERMISSIONS['analytics:read'],
    PERMISSIONS['reports:read'],
    PERMISSIONS['settings:read'],
    PERMISSIONS['2fa:manage'],
  ],
  'SUPERADMIN': [
    // Super admin has all permissions
    ...Object.values(PERMISSIONS),
  ],
  'SUPER_ADMIN': [
    // Alternative naming for super admin
    ...Object.values(PERMISSIONS),
  ],
};

/**
 * Check if user has a specific role
 */
export function hasRole(user: User | null, role: string): boolean {
  if (!user || !user.roles || !Array.isArray(user.roles)) {
    return false;
  }
  
  return user.roles.includes(role.toUpperCase());
}

/**
 * Check if user has any of the specified roles
 */
export function hasAnyRole(user: User | null, roles: string[]): boolean {
  if (!user || !user.roles || !Array.isArray(user.roles)) {
    return false;
  }
  
  const userRoles = user.roles.map(role => role.toUpperCase());
  return roles.some(role => userRoles.includes(role.toUpperCase()));
}

/**
 * Check if user has all of the specified roles
 */
export function hasAllRoles(user: User | null, roles: string[]): boolean {
  if (!user || !user.roles || !Array.isArray(user.roles)) {
    return false;
  }
  
  const userRoles = user.roles.map(role => role.toUpperCase());
  return roles.every(role => userRoles.includes(role.toUpperCase()));
}

/**
 * Check if user has a specific permission
 */
export function hasPermission(user: User | null, permission: string): boolean {
  if (!user) {
    return false;
  }
  
  // Check explicit permissions first
  if (user.permissions && Array.isArray(user.permissions)) {
    if (user.permissions.includes(permission)) {
      return true;
    }
  }
  
  // Check role-based permissions
  if (user.roles && Array.isArray(user.roles)) {
    for (const role of user.roles) {
      const rolePermissions = ROLE_PERMISSIONS[role.toUpperCase()];
      if (rolePermissions && rolePermissions.includes(permission)) {
        return true;
      }
    }
  }
  
  return false;
}

/**
 * Check if user has any of the specified permissions
 */
export function hasAnyPermission(user: User | null, permissions: string[]): boolean {
  if (!user) {
    return false;
  }
  
  return permissions.some(permission => hasPermission(user, permission));
}

/**
 * Check if user has all of the specified permissions
 */
export function hasAllPermissions(user: User | null, permissions: string[]): boolean {
  if (!user) {
    return false;
  }
  
  return permissions.every(permission => hasPermission(user, permission));
}

/**
 * Check if user has a role with higher or equal hierarchy level
 */
export function hasRoleLevel(user: User | null, requiredRole: string): boolean {
  if (!user || !user.roles || !Array.isArray(user.roles)) {
    return false;
  }
  
  const requiredLevel = ROLE_HIERARCHY[requiredRole.toUpperCase()] || 0;
  
  return user.roles.some(role => {
    const userLevel = ROLE_HIERARCHY[role.toUpperCase()] || 0;
    return userLevel >= requiredLevel;
  });
}

/**
 * Check if user is an admin (ADMIN or SUPERADMIN)
 */
export function isAdmin(user: User | null): boolean {
  return hasAnyRole(user, ['ADMIN', 'SUPERADMIN', 'SUPER_ADMIN']);
}

/**
 * Check if user is a super admin
 */
export function isSuperAdmin(user: User | null): boolean {
  return hasAnyRole(user, ['SUPERADMIN', 'SUPER_ADMIN']);
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(user: User | null): boolean {
  return !!user;
}

/**
 * Get user's highest role level
 */
export function getHighestRoleLevel(user: User | null): number {
  if (!user || !user.roles || !Array.isArray(user.roles)) {
    return 0;
  }
  
  return Math.max(
    ...user.roles.map(role => ROLE_HIERARCHY[role.toUpperCase()] || 0)
  );
}

/**
 * Get user's effective permissions (explicit + role-based)
 */
export function getEffectivePermissions(user: User | null): string[] {
  if (!user) {
    return [];
  }
  
  const permissions = new Set<string>();
  
  // Add explicit permissions
  if (user.permissions && Array.isArray(user.permissions)) {
    user.permissions.forEach(permission => permissions.add(permission));
  }
  
  // Add role-based permissions
  if (user.roles && Array.isArray(user.roles)) {
    user.roles.forEach(role => {
      const rolePermissions = ROLE_PERMISSIONS[role.toUpperCase()];
      if (rolePermissions) {
        rolePermissions.forEach(permission => permissions.add(permission));
      }
    });
  }
  
  return Array.from(permissions);
}

/**
 * Check if user can perform an action on a resource
 * This is a higher-level function that combines role and permission checks
 */
export function canPerformAction(
  user: User | null,
  action: string,
  resource: string
): boolean {
  const permission = `${resource}:${action}`;
  return hasPermission(user, permission);
}

/**
 * Get user's display role (highest role for display purposes)
 */
export function getDisplayRole(user: User | null): string {
  if (!user || !user.roles || !Array.isArray(user.roles)) {
    return 'User';
  }
  
  // Return the highest role for display
  const sortedRoles = user.roles.sort((a, b) => {
    const levelA = ROLE_HIERARCHY[a.toUpperCase()] || 0;
    const levelB = ROLE_HIERARCHY[b.toUpperCase()] || 0;
    return levelB - levelA;
  });
  
  return sortedRoles[0] || 'User';
}
