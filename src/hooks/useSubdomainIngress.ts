// AEGIS V5.0 — useSubdomainIngress Hook
// Compliant with TURING-LAW-000, AEG-042 (<350 lines), TURING-LAW-043, TURING-LAW-044

import { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/store';
import { selectSessionUser } from '../store/selectors/sessionSelectors';
import { finalizeAuthenticatedSession } from '../utils/authSession';
import { safeStorage } from '../utils/safeStorage';
import { buildSsoHandoffUrl, parseSsoHandoffHash } from '../utils/routing/ssoHandoff.fp';
import { resolveSubdomainIngress } from '../utils/subdomainIngressResolver';
import {
  buildAuthGatewayUrl,
  CAPTAIN_ORIGIN,
  EMPLOYEE_ORIGIN,
  isCaptainRole,
  isLocalDevHost,
  resolvePortalFromHost,
  resolvePostLoginDestination,
} from '../utils/routing/subdomainRole.fp';
import { isSuperUserAliasRole, normalizeRoleToken } from '../utils/superUserAccess';
import { createLogger } from '../utils/logger';

const log = createLogger('SubdomainIngress');

/**
 * TURING-LAW-044 (Need-to-Know) role validation map.
 * Maps subdomain expectedRole to the set of normalized user roles that are authorized.
 */
const ROLE_AUTHORIZATION_MAP: Record<string, (role: string) => boolean> = {
  tenant: (role: string) => role === 'tenant',
  landlord: (role: string) => role === 'landlord' || role === 'property-owner',
  superadmin: (role: string) => isSuperUserAliasRole(role),
};

/**
 * TURING-LAW-043: Intro Phase
 * Validates subdomain ingress environment is ready for routing.
 */
function onIngressIntro(): boolean {
  if (typeof window === 'undefined') return false;
  return true;
}

/**
 * TURING-LAW-043: Outro Phase
 * Logs final routing decision for audit trail.
 */
function onIngressOutro(action: string, target?: string): void {
  if (process.env.NODE_ENV !== 'production') {
    log.info(`Ingress resolution: ${action}${target ? ` → ${target}` : ''}`);
  }
}

/**
 * Auto-routes users to the correct portal based on the browser hostname.
 *
 * Enforcement rules (TURING-LAW-044 — Need-to-Know):
 * 1. If subdomain requires auth and user is not logged in → redirect to /signin
 * 2. If subdomain requires a specific role and user's role doesn't match → block
 * 3. If subdomain has a targetPath and user is authorized → navigate to it
 *
 * This hook is idempotent — it runs once per mount and guards against re-runs.
 */
export function useSubdomainIngress(): void {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAppSelector(selectSessionUser);
  const isAuthLoading = useAppSelector(state => state.user.isLoading);
  const hasResolved = useRef(false);
  const lastResolvedKey = useRef<string | null>(null);

  useEffect(() => {
    if (!onIngressIntro()) return;
    if (isAuthLoading) return;

    // Consume cross-subdomain SSO handoff (#wc_sso=...) before evaluating !user
    if (typeof window !== 'undefined') {
      const ssoPayload = parseSsoHandoffHash(window.location.hash);
      if (ssoPayload) {
        hasResolved.current = true;
        finalizeAuthenticatedSession({
          dispatch,
          user: ssoPayload.user as never,
          token: ssoPayload.token,
          provider: 'sso',
        });
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        onIngressOutro('sso-handoff-hydrated');
        return;
      }
    }

    const portal = resolvePortalFromHost();
    const resolutionKey = `${portal}|${user?.id ?? 'anon'}|${location.pathname}|${location.search}`;
    if (hasResolved.current && lastResolvedKey.current === resolutionKey) return;
    lastResolvedKey.current = resolutionKey;
    const resolution = resolveSubdomainIngress();

    // Auth subdomain (auth.whitecaves.com) — if already authenticated, redirect via resolvePostLoginDestination
    if (portal === 'auth' || resolution.subdomain === 'auth') {
      if (user) {
        hasResolved.current = true;
        const params = new URLSearchParams(location.search);
        const redirectParam = params.get('redirect') || params.get('redirect_uri');
        const roles = Array.isArray((user as { roles?: string[] }).roles)
          ? ((user as { roles?: string[] }).roles as string[])
          : user.role
            ? [user.role]
            : [];
        const dest = resolvePostLoginDestination({
          userRoles: roles,
          defaultRole: user.role ?? null,
          redirectParam,
        });
        const ssoDest = buildSsoHandoffUrl(
          dest,
          safeStorage.get('token') || 'cookie-session',
          user
        );
        if (typeof window !== 'undefined' && window.location.href !== ssoDest) {
          window.location.replace(ssoDest);
        }
        onIngressOutro('auth-authenticated-redirect', ssoDest);
        return;
      }
      if (resolution.targetPath && location.pathname === '/') {
        hasResolved.current = true;
        navigate(resolution.targetPath, { replace: true });
        onIngressOutro('auth-redirect', resolution.targetPath);
      }
      return;
    }

    // Client/role portal subdomains — if unauthenticated (and no stored token hydrating), redirect to auth.whitecaves.com preserving return URL
    const hasStoredToken = Boolean(safeStorage.get('token') || safeStorage.get('whitecaves_token'));
    if (
      (portal === 'tenant' ||
        portal === 'landlord' ||
        portal === 'buyer' ||
        portal === 'seller' ||
        portal === 'captain' ||
        portal === 'hunter' ||
        portal === 'agent' ||
        portal === 'employee' ||
        portal === 'md') &&
      !user &&
      !hasStoredToken
    ) {
      hasResolved.current = true;
      const returnTarget =
        typeof window !== 'undefined' && window.location.href ? window.location.href : portal;
      if (
        typeof window !== 'undefined' &&
        isLocalDevHost(window.location.hostname) &&
        !window.location.hostname.toLowerCase().endsWith('.localhost')
      ) {
        const localAuthPath = `/?portal=auth&redirect=${encodeURIComponent(returnTarget)}`;
        navigate(localAuthPath, { replace: true });
        onIngressOutro('portal-auth-gateway-redirect', localAuthPath);
        return;
      }
      const authUrl = buildAuthGatewayUrl(returnTarget);
      if (typeof window !== 'undefined') {
        window.location.replace(authUrl);
      }
      onIngressOutro('portal-auth-gateway-redirect', authUrl);
      return;
    }

    // Captain / Hunter roles (e.g. Mr. Jerry) visiting app.whitecaves.com or whitecaves.com
    // must be routed to https://employee.whitecaves.com/captain without redirect loops.
    if (
      user &&
      portal === 'hub' &&
      typeof window !== 'undefined' &&
      !isLocalDevHost(window.location.hostname) &&
      isCaptainRole(user.role, (user as { roles?: string[] }).roles)
    ) {
      hasResolved.current = true;
      const ssoCaptainUrl = buildSsoHandoffUrl(
        CAPTAIN_ORIGIN,
        safeStorage.get('token') || 'cookie-session',
        user
      );
      if (window.location.origin !== EMPLOYEE_ORIGIN) {
        window.location.replace(ssoCaptainUrl);
      }
      onIngressOutro('captain-hub-redirect', ssoCaptainUrl);
      return;
    }

    // Default subdomain (localhost, apex) — no auto-routing needed
    if (resolution.subdomain === 'default') {
      onIngressOutro('skip-default');
      return;
    }

    // App subdomain (general CRM gateway) — requires auth but no specific role
    if (resolution.subdomain === 'app') {
      if (
        location.pathname.startsWith('/server-status') ||
        location.pathname.startsWith('/signin') ||
        location.pathname.startsWith('/auth')
      ) {
        onIngressOutro('skip-public-server-status');
        return;
      }
      if (resolution.requiresAuth && !user) {
        hasResolved.current = true;
        const cleanPath = location.pathname.slice(0, 256);
        const returnTo = encodeURIComponent(cleanPath);
        navigate(`/signin?redirect_uri=${returnTo}`, { replace: true });
        onIngressOutro('app-auth-required', '/signin');
      }
      // User is logged in at app.whitecaves.com — let normal routing handle it
      return;
    }

    // Portal subdomains (tenant, landlord, md) — require auth + role
    if (resolution.requiresAuth && !user) {
      if (location.pathname.startsWith('/signin') || location.pathname.startsWith('/auth')) {
        return;
      }
      hasResolved.current = true;
      const cleanPath = (resolution.targetPath || location.pathname).slice(0, 256);
      const returnTo = encodeURIComponent(cleanPath);
      navigate(`/signin?redirect_uri=${returnTo}`, { replace: true });
      onIngressOutro('portal-auth-required', '/signin');
      return;
    }

    // TURING-LAW-044: Role-based access control for portal subdomains
    if (resolution.expectedRole && user) {
      const userRole = normalizeRoleToken(user.role) || '';
      const isAuthorized = ROLE_AUTHORIZATION_MAP[resolution.expectedRole];

      if (isAuthorized && !isAuthorized(userRole)) {
        // User's role doesn't match this subdomain — redirect to their correct portal
        hasResolved.current = true;
        navigate('/dashboard', { replace: true });
        onIngressOutro('role-mismatch-redirect', '/dashboard');
        return;
      }
    }

    // Authorized user on a portal subdomain — navigate to portal target
    if (resolution.targetPath && location.pathname === '/') {
      hasResolved.current = true;
      navigate(resolution.targetPath, { replace: true });
      onIngressOutro('portal-redirect', resolution.targetPath);
    }
  }, [isAuthLoading, user, navigate, location.pathname, location.search]);
}
