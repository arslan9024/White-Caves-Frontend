import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { hasPermission, type RbacUser } from '../domain/rbac/rbac.fp';
import {
  clearAllStoredAuthTokens,
  getActiveSocketAuthToken,
  syncSocketAuthToken,
} from '../services/socketAuthSync';

export interface AuthState {
  readonly user: RbacUser | null;
  readonly isAuthenticated: boolean;
  readonly isLoading: boolean;
}

export interface AuthActions {
  readonly setSession: (user: RbacUser, token?: string | null) => void;
  readonly clearSession: () => void;
  readonly switchRole: (role: string, floor: number, permissions?: readonly string[]) => void;
  readonly checkPermission: (perm: string) => boolean;
}

const AuthStateContext = createContext<AuthState | undefined>(undefined);
const AuthActionsContext = createContext<AuthActions | undefined>(undefined);

export const AuthSessionContext = AuthStateContext;

const AUTH_ME_ENDPOINT = '/api/auth/me';

export const AuthSessionProvider: React.FC<{
  children: React.ReactNode;
  initialUser?: RbacUser | null;
  skipHydration?: boolean;
}> = ({ children, initialUser = null, skipHydration = false }) => {
  const [user, setUser] = useState<RbacUser | null>(initialUser);
  const [isLoading, setIsLoading] = useState<boolean>(!skipHydration && initialUser === null);
  const userRef = useRef<RbacUser | null>(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    if (skipHydration || initialUser !== null) return;
    let active = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    fetch(AUTH_ME_ENDPOINT, { credentials: 'include', signal: controller.signal })
      .then(res => (res.ok ? res.json() : null))
      .then((data: { user?: RbacUser } | RbacUser | null) => {
        if (!active || !data) return;
        const resolved = 'user' in data ? (data.user ?? null) : (data as RbacUser);
        if (resolved && typeof resolved.id === 'string') {
          setUser(resolved);
          syncSocketAuthToken(getActiveSocketAuthToken());
        }
      })
      .catch(() => {
        // Fail-closed: remain unauthenticated on network/401/timeout error
      })
      .finally(() => {
        clearTimeout(timeoutId);
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
      clearTimeout(timeoutId);
    };
  }, [skipHydration, initialUser]);

  const setSession = useCallback((nextUser: RbacUser, token?: string | null) => {
    setUser(nextUser);
    setIsLoading(false);
    syncSocketAuthToken(token ?? getActiveSocketAuthToken());
  }, []);

  const clearSession = useCallback(() => {
    clearAllStoredAuthTokens();
    syncSocketAuthToken(null);
    setUser(null);
    setIsLoading(false);
  }, []);

  const switchRole = useCallback((role: string, floor: number, permissions?: readonly string[]) => {
    setUser(prev =>
      prev
        ? {
            ...prev,
            role,
            floor,
            permissions: permissions ?? prev.permissions,
          }
        : null
    );
  }, []);

  const checkPermission = useCallback((perm: string) => hasPermission(userRef.current, perm), []);

  const stateValue = useMemo<AuthState>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
    }),
    [user, isLoading]
  );

  const actionsValue = useMemo<AuthActions>(
    () => ({
      setSession,
      clearSession,
      switchRole,
      checkPermission,
    }),
    [setSession, clearSession, switchRole, checkPermission]
  );

  return (
    <AuthStateContext.Provider value={stateValue}>
      <AuthActionsContext.Provider value={actionsValue}>{children}</AuthActionsContext.Provider>
    </AuthStateContext.Provider>
  );
};

export function useAuthState(): AuthState {
  const ctx = useContext(AuthStateContext);
  if (!ctx) {
    throw new Error('useAuthState must be used within AuthSessionProvider');
  }
  return ctx;
}

export function useAuthActions(): AuthActions {
  const ctx = useContext(AuthActionsContext);
  if (!ctx) {
    throw new Error('useAuthActions must be used within AuthSessionProvider');
  }
  return ctx;
}

export function useAuthSession(): AuthState & AuthActions {
  return { ...useAuthState(), ...useAuthActions() };
}
