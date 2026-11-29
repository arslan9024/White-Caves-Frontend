import { useMemo, useCallback } from 'react';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import {
  selectAuthUser,
  selectActiveRole,
  selectAvailableRoles,
  selectIsLoggedIn,
  switchActiveRole,
} from '../store/authSlice';

export interface UseUserRoleReturn {
  user: any;
  activeRole: string;
  roles: string[];
  isAuthenticated: boolean;
  isManagingDirector: boolean;
  isFounder: boolean;
  accessLevel: number;
  canAccessModule: (moduleName: string) => boolean;
  switchRole: (role: string) => void;
}

const FOUNDER_EMAIL = 'arslanmalikgoraha@gmail.com';

export function useUserRole(): UseUserRoleReturn {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const activeRole = useAppSelector(selectActiveRole);
  const roles = useAppSelector(selectAvailableRoles);
  const isAuthenticated = useAppSelector(selectIsLoggedIn);

  const isFounder = useMemo(() => {
    return user?.email?.toLowerCase() === FOUNDER_EMAIL;
  }, [user?.email]);

  const isManagingDirector = useMemo(() => {
    const r = (activeRole || '').toLowerCase();
    return isFounder || r === 'managing_director' || r === 'md';
  }, [isFounder, activeRole]);

  const accessLevel = useMemo(() => {
    if (isFounder || isManagingDirector) return 6;
    if (typeof user?.accessLevel === 'number') return user.accessLevel;
    const r = (activeRole || '').toLowerCase();
    if (r === 'director') return 5;
    if (r === 'manager') return 4;
    if (r === 'supervisor') return 3;
    if (r === 'team_leader') return 2;
    if (r === 'employee' || r === 'agent') return 1;
    return 1;
  }, [isFounder, isManagingDirector, user?.accessLevel, activeRole]);

  const canAccessModule = useCallback(
    (moduleName: string): boolean => {
      if (isFounder || isManagingDirector) return true;
      const mod = moduleName.toLowerCase();
      const r = (activeRole || '').toLowerCase();

      // Executive / Sanctum modules require min Level 4
      if (mod.includes('sanctum') || mod.includes('executive') || mod.includes('finance')) {
        return accessLevel >= 4;
      }
      // Supervisor operations require min Level 3
      if (mod.includes('supervisor') || mod.includes('campaign')) {
        return accessLevel >= 3;
      }
      // External portals
      if (mod.includes('landlord')) return r === 'landlord';
      if (mod.includes('tenant')) return r === 'tenant';
      if (mod.includes('buyer')) return r === 'buyer';
      if (mod.includes('seller')) return r === 'seller';

      return true;
    },
    [isFounder, isManagingDirector, activeRole, accessLevel]
  );

  const switchRole = useCallback(
    (newRole: string) => {
      dispatch(switchActiveRole(newRole));
    },
    [dispatch]
  );

  return {
    user,
    activeRole,
    roles,
    isAuthenticated,
    isManagingDirector,
    isFounder,
    accessLevel,
    canAccessModule,
    switchRole,
  };
}

export default useUserRole;
