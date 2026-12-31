// Pure FP helpers for Centralized SSO Gateway (auth.whitecaves.com)

export const AUTH_GATEWAY_ORIGIN = 'https://auth.whitecaves.com';
export const DEFAULT_APP_ORIGIN = 'https://app.whitecaves.com';

const ROLE_DASHBOARD_MAP: Record<string, string> = {
  md: 'https://md.whitecaves.com',
  managing_director: 'https://md.whitecaves.com',
  admin: 'https://md.whitecaves.com',
  owner: 'https://md.whitecaves.com',
  superadmin: 'https://md.whitecaves.com',
  employee: 'https://employee.whitecaves.com',
  agent: 'https://agent.whitecaves.com',
  landlord: 'https://landlord.whitecaves.com',
  tenant: 'https://tenant.whitecaves.com',
  captain: 'https://employee.whitecaves.com/captain',
  acting_captain: 'https://employee.whitecaves.com/captain',
  squad_captain: 'https://employee.whitecaves.com/captain',
  hunter: 'https://employee.whitecaves.com/hunter',
  lead_hunter: 'https://employee.whitecaves.com/hunter',
  buyer: 'https://buyer.whitecaves.com',
  seller: 'https://seller.whitecaves.com',
};

/**
 * Detects whether the current host or path is the centralized auth gateway.
 */
export function isAuthGatewayHost(
  hostname: string = typeof window !== 'undefined' ? window.location.hostname : '',
  pathname: string = typeof window !== 'undefined' ? window.location.pathname : ''
): boolean {
  const cleanHost = hostname.toLowerCase().trim();
  if (cleanHost === 'auth.whitecaves.com' || cleanHost.startsWith('auth.')) {
    return true;
  }
  return pathname.startsWith('/auth/');
}

/**
 * Validates a `?returnTo=` URL to prevent open-redirect vulnerabilities.
 * Only allows `whitecaves.com`, `*.whitecaves.com`, or `localhost` in dev.
 */
export function validateReturnToUrl(
  returnTo: string | null | undefined,
  isProd: boolean = process.env.NODE_ENV === 'production'
): string | null {
  if (!returnTo || typeof returnTo !== 'string') return null;

  try {
    const parsed = new URL(returnTo.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }

    const host = parsed.hostname.toLowerCase();
    const isWhiteCaves = host === 'whitecaves.com' || host.endsWith('.whitecaves.com');
    const isLocal =
      !isProd && (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.localhost'));

    return isWhiteCaves || isLocal ? parsed.toString() : null;
  } catch {
    return null;
  }
}

const CAPTAIN_ROLES = new Set([
  'captain',
  'acting_captain',
  'squad_captain',
  'hunter',
  'lead_hunter',
]);

/**
 * Resolves the destination dashboard URL for a given role, honoring a validated `returnTo`.
 * Captain/Hunter roles are strictly prevented from returning to `app.whitecaves.com`.
 */
export function resolveRoleDashboardUrl(
  role: string | null | undefined,
  returnTo?: string | null,
  isProd: boolean = process.env.NODE_ENV === 'production'
): string {
  const normalized = (role || 'employee').trim().toLowerCase();
  const validReturnTo = validateReturnToUrl(returnTo, isProd);
  if (validReturnTo) {
    if (CAPTAIN_ROLES.has(normalized)) {
      try {
        const host = new URL(validReturnTo).hostname.toLowerCase();
        if (host === 'employee.whitecaves.com') {
          return validReturnTo;
        }
      } catch {
        // fall through to captain origin
      }
    } else {
      return validReturnTo;
    }
  }

  return ROLE_DASHBOARD_MAP[normalized] || DEFAULT_APP_ORIGIN;
}

/**
 * Builds the centralized auth gateway redirect URL with an encoded `returnTo` parameter.
 */
export function buildAuthGatewayRedirectUrl(currentHref: string): string {
  return `${AUTH_GATEWAY_ORIGIN}?returnTo=${encodeURIComponent(currentHref)}`;
}
