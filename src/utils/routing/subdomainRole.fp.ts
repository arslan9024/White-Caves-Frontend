/**
 * Pure FP helpers for White Caves subdomain-to-role routing & SSO redirects.
 * Compliant with AEGIS V6.0 (AEG-042 <350 lines, AEG-046 OOP/FP split).
 */

export type PortalRole =
  | 'hub'
  | 'auth'
  | 'tenant'
  | 'landlord'
  | 'buyer'
  | 'seller'
  | 'captain'
  | 'hunter'
  | 'agent'
  | 'employee'
  | 'md';
export type ClientPortalRole =
  'tenant' | 'landlord' | 'buyer' | 'seller' | 'captain' | 'hunter' | 'agent' | 'employee' | 'md';

export const AUTH_GATEWAY_ORIGIN = 'https://auth.whitecaves.com';
export const HUB_ORIGIN = 'https://app.whitecaves.com';
export const CAPTAIN_ORIGIN = 'https://captain.whitecaves.com';
export const PUBLIC_SITE_ORIGIN = 'https://whitecaves.com';

export const ROLE_PUBLIC_CATEGORY_MAP: Record<ClientPortalRole, string> = {
  tenant: 'tenant',
  landlord: 'landlord',
  buyer: 'buyer',
  seller: 'seller',
  captain: 'captain',
  hunter: 'hunter',
  agent: 'agent',
  employee: 'careers',
  md: 'about',
};

export function resolvePublicCategoryUrl(role: PortalRole): string {
  const category = (ROLE_PUBLIC_CATEGORY_MAP as Record<string, string>)[role];
  return category ? `${PUBLIC_SITE_ORIGIN}/${category}` : PUBLIC_SITE_ORIGIN;
}

const CLIENT_ROLE_ORIGINS: Record<ClientPortalRole, string> = {
  tenant: 'https://tenant.whitecaves.com',
  landlord: 'https://landlord.whitecaves.com',
  buyer: 'https://buyer.whitecaves.com',
  seller: 'https://seller.whitecaves.com',
  captain: CAPTAIN_ORIGIN,
  hunter: 'https://hunter.whitecaves.com',
  agent: 'https://agent.whitecaves.com',
  employee: 'https://employee.whitecaves.com',
  md: 'https://md.whitecaves.com',
};

const VALID_PORTAL_ROLES: ReadonlySet<string> = new Set<PortalRole>([
  'hub',
  'auth',
  'tenant',
  'landlord',
  'buyer',
  'seller',
  'captain',
  'hunter',
  'agent',
  'employee',
  'md',
]);

const CLIENT_ROLES: ReadonlySet<string> = new Set<ClientPortalRole>([
  'tenant',
  'landlord',
  'buyer',
  'seller',
  'captain',
  'hunter',
  'agent',
  'employee',
  'md',
]);

const CAPTAIN_ROLE_ALIASES: ReadonlySet<string> = new Set([
  'captain',
  'acting_captain',
  'squad_captain',
  'hunter',
]);

export function isCaptainRole(role?: string | null, roles?: readonly string[]): boolean {
  const normalized = (role || '').toLowerCase().trim();
  if (CAPTAIN_ROLE_ALIASES.has(normalized)) return true;
  if (!Array.isArray(roles)) return false;
  return roles.some(r => CAPTAIN_ROLE_ALIASES.has((r || '').toLowerCase().trim()));
}

export function isLocalDevHost(hostname: string): boolean {
  const clean = hostname.split(',')[0].split(':')[0].toLowerCase().trim();
  return clean === 'localhost' || clean === '127.0.0.1' || clean.endsWith('.localhost');
}

/**
 * Maps a hostname (including X-Forwarded-Host / staging hostnames and optional
 * `?portal=<role>` on localhost) to a canonical PortalRole.
 */
export function resolvePortalFromHost(
  hostname: string = typeof window !== 'undefined' ? window.location.hostname : '',
  search: string = typeof window !== 'undefined' ? window.location.search : ''
): PortalRole {
  const cleanHost = hostname.split(',')[0].split(':')[0].toLowerCase().trim();

  if (isLocalDevHost(cleanHost) && search) {
    const params = new URLSearchParams(search);
    const portalOverride = params.get('portal')?.toLowerCase().trim();
    if (portalOverride && VALID_PORTAL_ROLES.has(portalOverride)) {
      return portalOverride as PortalRole;
    }
  }

  for (const role of [
    'auth',
    'tenant',
    'landlord',
    'buyer',
    'seller',
    'captain',
    'hunter',
    'agent',
    'employee',
    'md',
  ] as const) {
    if (
      cleanHost === `${role}.whitecaves.com` ||
      cleanHost.startsWith(`${role}.`) ||
      cleanHost.startsWith(`${role}-`) ||
      cleanHost.includes(`-${role}.`)
    ) {
      return role;
    }
  }

  return 'hub';
}

/**
 * Strictly validates that a redirect URL belongs to `whitecaves.com` or `*.whitecaves.com`
 * (or `localhost` / `127.0.0.1` in non-production). Rejects protocol-relative or external URLs.
 */
export function isTrustedWhiteCavesOrigin(
  candidateUrl: string | null | undefined,
  isProd: boolean = process.env.NODE_ENV === 'production'
): boolean {
  if (!candidateUrl || typeof candidateUrl !== 'string') return false;
  const trimmed = candidateUrl.trim();
  if (!trimmed || trimmed.startsWith('//')) return false;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;

    const host = parsed.hostname.toLowerCase();
    const isWhiteCaves = host === 'whitecaves.com' || host.endsWith('.whitecaves.com');
    const isLocal = !isProd && isLocalDevHost(host);
    return isWhiteCaves || isLocal;
  } catch {
    return false;
  }
}

/**
 * Returns the canonical origin for a client portal role, or HUB_ORIGIN for staff/hub.
 */
export function getOriginForRole(role: string | null | undefined): string {
  const normalized = (role || '').toLowerCase().trim();
  if (normalized in CLIENT_ROLE_ORIGINS) {
    return CLIENT_ROLE_ORIGINS[normalized as ClientPortalRole];
  }
  return HUB_ORIGIN;
}

/**
 * Builds `https://auth.whitecaves.com?redirect=<encoded_target>` from either a role name
 * (e.g. `'tenant'`) or a trusted `*.whitecaves.com` origin/URL.
 */
export function buildAuthGatewayUrl(
  targetRoleOrOrigin: string,
  isProd: boolean = process.env.NODE_ENV === 'production'
): string {
  const normalized = targetRoleOrOrigin.trim().toLowerCase();
  let targetUrl: string;

  if (normalized in CLIENT_ROLE_ORIGINS) {
    targetUrl = CLIENT_ROLE_ORIGINS[normalized as ClientPortalRole];
  } else if (normalized === 'hub' || normalized === 'staff' || normalized === 'admin') {
    targetUrl = HUB_ORIGIN;
  } else if (isTrustedWhiteCavesOrigin(targetRoleOrOrigin, isProd)) {
    targetUrl = targetRoleOrOrigin.trim();
  } else {
    targetUrl = HUB_ORIGIN;
  }

  return `${AUTH_GATEWAY_ORIGIN}?redirect=${encodeURIComponent(targetUrl)}`;
}

export interface PostLoginResolutionInput {
  userRoles?: readonly string[];
  defaultRole?: string | null;
  redirectParam?: string | null;
  isProd?: boolean;
}

/**
 * Resolves the post-login destination URL:
 * 1. If `redirectParam` is a trusted `*.whitecaves.com` URL, return it.
 * 2. Otherwise, pick the user's primary client role subdomain (`tenant`, `landlord`, `buyer`, `seller`)
 *    or `https://app.whitecaves.com` for staff/admin.
 */
const MAX_REDIRECT_LENGTH = 512;
const AUTH_LOOP_PATH_REGEX = /^\/(signin|signup|auth(\/|$))/i;

/**
 * Unwraps nested `redirect` / `redirect_uri` query params, rejects self-referential
 * `/signin` or `/auth/*` loops, and enforces a 512-char ceiling.
 */
export function sanitizeRedirectUrl(
  raw?: string | null,
  isProd = process.env.NODE_ENV === 'production'
): string | null {
  if (!raw || typeof raw !== 'string') return null;
  let current = raw.trim();
  if (!current) return null;

  for (let depth = 0; depth < 5; depth += 1) {
    try {
      const parsed = new URL(current);
      const nested = parsed.searchParams.get('redirect') || parsed.searchParams.get('redirect_uri');
      if (nested && nested !== current) {
        current = nested.trim();
        continue;
      }
      if (AUTH_LOOP_PATH_REGEX.test(parsed.pathname)) {
        return null;
      }
      if (!isTrustedWhiteCavesOrigin(current, isProd)) {
        return null;
      }
      return current.length <= MAX_REDIRECT_LENGTH ? current : parsed.origin;
    } catch {
      return null;
    }
  }
  return null;
}

export function resolvePostLoginDestination({
  userRoles = [],
  defaultRole = null,
  redirectParam = null,
  isProd = process.env.NODE_ENV === 'production',
}: PostLoginResolutionInput): string {
  const safeRedirect = sanitizeRedirectUrl(redirectParam, isProd);
  if (safeRedirect) {
    return safeRedirect;
  }

  const normalizedDefault = (defaultRole || '').toLowerCase().trim();
  if (CAPTAIN_ROLE_ALIASES.has(normalizedDefault)) {
    return CAPTAIN_ORIGIN;
  }
  if (CLIENT_ROLES.has(normalizedDefault)) {
    return CLIENT_ROLE_ORIGINS[normalizedDefault as ClientPortalRole];
  }

  const matchedCaptainRole = userRoles
    .map(r => r.toLowerCase().trim())
    .find(r => CAPTAIN_ROLE_ALIASES.has(r));

  if (matchedCaptainRole) {
    return CAPTAIN_ORIGIN;
  }

  const matchedClientRole = userRoles
    .map(r => r.toLowerCase().trim())
    .find(r => CLIENT_ROLES.has(r));

  if (matchedClientRole) {
    return CLIENT_ROLE_ORIGINS[matchedClientRole as ClientPortalRole];
  }

  return HUB_ORIGIN;
}

/**
 * Returns the dashboard path for a given client portal role.
 */
export function getPortalPathForRole(role: ClientPortalRole): string {
  const map: Record<ClientPortalRole, string> = {
    tenant: '/tenant-portal',
    landlord: '/landlord-portal',
    buyer: '/buyer-portal',
    seller: '/seller-portal',
    captain: '/captain',
    hunter: '/hunter-portal',
    agent: '/dashboard',
    employee: '/dashboard',
    md: '/md/command-center',
  };
  return map[role];
}
