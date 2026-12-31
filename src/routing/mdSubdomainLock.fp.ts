// src/routing/mdSubdomainLock.fp.ts (< 350 lines | AEG-042, AEG-051)
import { resolveRoleDashboardUrl } from '../utils/authRedirect.fp';

export const MD_LOCKED_PATHS = ['/aicc-sanctum', '/white-caves-hq'] as const;
export const MD_SUBDOMAIN_HOST = 'md.whitecaves.com' as const;

export interface MdSubdomainAccessDecision {
  readonly allowed: boolean;
  readonly statusCode: 200 | 403;
  readonly redirectTo?: string;
  readonly reason?: string;
}

/**
 * 1.1 Pure FP guard for `md.whitecaves.com/aicc-sanctum` and `md.whitecaves.com/white-caves-hq`.
 * Rejects non-MD roles (`CAPTAIN`, `AGENT`, `TENANT`, etc.) with 403.
 */
export function evaluateMdSubdomainAccess(
  role: string | null | undefined,
  pathname: string
): MdSubdomainAccessDecision {
  const normalizedPath = pathname.trim().toLowerCase();
  const isMdLockedPath = MD_LOCKED_PATHS.some(
    p => normalizedPath === p || normalizedPath.startsWith(`${p}/`)
  );

  const normalizedRole = String(role || '')
    .trim()
    .toLowerCase();
  const isMd =
    normalizedRole === 'managing_director' || normalizedRole === 'md' || normalizedRole === 'owner';

  if (isMdLockedPath && !isMd) {
    return {
      allowed: false,
      statusCode: 403,
      redirectTo: resolveRoleDashboardUrl(normalizedRole || 'employee'),
      reason: 'Forbidden: Managing Director clearance required for md.whitecaves.com',
    };
  }

  return { allowed: true, statusCode: 200 };
}
