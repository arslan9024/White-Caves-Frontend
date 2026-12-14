/**
 * Socket.io connection configuration.
 *
 * Single source of truth for resolving the realtime server origin so the
 * REST layer and every socket consumer agree on where the backend lives.
 *
 * Resolution priority:
 *  1. VITE_API_URL (origin only — any path such as `/api` is stripped),
 *     required for production where the API lives on another origin
 *     (e.g. Cloudflare Tunnel / server.whitecaves.com) than the Vercel frontend.
 *  2. Production canonical backend origin (https://server.whitecaves.com) when
 *     running a production build without an explicit VITE_API_URL override.
 *  3. Browser origin (development, where Vite proxies to the API).
 *  4. Local API default (CANONICAL_PORTS.server — see server/index.ts).
 */
import logger from '../utils/logger';
import { buildLocalOrigin } from '../../shared/contracts/networkConfig.fp';

export const LOCAL_API_ORIGIN = buildLocalOrigin('server');
export const PRODUCTION_API_ORIGIN = 'https://server.whitecaves.com';

export function resolveSocketUrl(): string {
  const raw = (import.meta.env.VITE_API_URL as string | undefined)?.trim();

  if (raw) {
    try {
      const base = typeof window !== 'undefined' ? window.location.origin : LOCAL_API_ORIGIN;
      const parsed = new URL(raw, base);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('Unsupported socket origin protocol');
      }
      return parsed.origin;
    } catch {
      logger.warn('[socketConfig] VITE_API_URL is invalid; falling back to browser origin.');
    }
  }

  if (import.meta.env.PROD) {
    return PRODUCTION_API_ORIGIN;
  }

  if (typeof window !== 'undefined') {
    return window.location.origin;
  }

  return LOCAL_API_ORIGIN;
}
