import React from 'react';
import { useAuthState } from '../../context/AuthSessionContext';
import { canAccessFloor, hasPermission } from '../../domain/rbac/rbac.fp';

export interface RequireFloorProps {
  readonly minFloor?: number;
  readonly permission?: string;
  readonly fallback?: React.ReactNode;
  readonly children: React.ReactNode;
}

/**
 * RBAC Guard Component (AEG-004 / AEG-043-P).
 * Protects routes and UI actions by Floor (1-13) and/or permission string.
 */
export const RequireFloor: React.FC<RequireFloorProps> = ({
  minFloor = 1,
  permission,
  fallback = null,
  children,
}) => {
  const { user, isAuthenticated, isLoading } = useAuthState();

  if (isLoading) return null;
  if (!isAuthenticated || !user) return <>{fallback}</>;
  if (!canAccessFloor(user, minFloor)) return <>{fallback}</>;
  if (permission && !hasPermission(user, permission)) return <>{fallback}</>;

  return <>{children}</>;
};
