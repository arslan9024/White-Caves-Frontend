/**
 * ssoHandoff.fp.ts
 * Pure helpers for cross-subdomain SSO session handoff via URL hash fragment (#wc_sso=...).
 * Hash fragments are never sent to the server in HTTP requests.
 */

const SSO_HASH_PREFIX = '#wc_sso=';

export interface SsoHandoffPayload {
  token: string;
  user: Record<string, unknown>;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(encoded: string): string {
  const padded =
    encoded.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Attaches an encoded `#wc_sso=` hash fragment to a cross-origin whitecaves.com URL
 * so the target subdomain can hydrate its localStorage/Redux session without looping back to auth.
 */
export function buildSsoHandoffUrl(
  targetUrl: string,
  token: string | null | undefined,
  user: unknown
): string {
  if (!token || !user || typeof user !== 'object') return targetUrl;
  try {
    const parsed = new URL(targetUrl);
    if (typeof window !== 'undefined' && parsed.origin === window.location.origin) {
      return targetUrl;
    }
    const payload = JSON.stringify({ token, user });
    parsed.hash = `wc_sso=${toBase64Url(payload)}`;
    return parsed.toString();
  } catch {
    return targetUrl;
  }
}

/**
 * Extracts and validates `#wc_sso=` from `window.location.hash`.
 */
export function parseSsoHandoffHash(hash: string): SsoHandoffPayload | null {
  if (!hash || !hash.startsWith(SSO_HASH_PREFIX)) return null;
  try {
    const raw = hash.slice(SSO_HASH_PREFIX.length);
    if (!raw) return null;
    const parsed = JSON.parse(fromBase64Url(raw)) as Partial<SsoHandoffPayload>;
    if (
      typeof parsed.token !== 'string' ||
      !parsed.token ||
      !parsed.user ||
      typeof parsed.user !== 'object'
    ) {
      return null;
    }
    return { token: parsed.token, user: parsed.user };
  } catch {
    return null;
  }
}
