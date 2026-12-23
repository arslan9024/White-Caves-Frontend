import { DEFAULT_APP_ORIGINS, MD_APEX_ROLE } from './routeTier.constants';
import { ROUTE_TIER_MANIFEST } from './routeTier.data';
import type { RouteResolutionResult, RouteTierEntry, TargetApp } from './routeTier.types';

export function findRouteTierEntry(pathname: string): RouteTierEntry | undefined {
  const normalized = pathname.trim().toLowerCase();
  return ROUTE_TIER_MANIFEST.find(
    entry => normalized === entry.path || normalized.startsWith(`${entry.path}/`)
  );
}

export function canAccessConfidentialRoute(userRole?: string): boolean {
  return userRole?.toUpperCase() === MD_APEX_ROLE;
}

export function buildCrossAppRedirectUrl(
  targetApp: TargetApp,
  pathname: string,
  origins: { readonly web: string; readonly frontend: string } = DEFAULT_APP_ORIGINS
): string {
  const base = targetApp === 'white-caves-web' ? origins.web : origins.frontend;
  const cleanBase = base.replace(/\/+$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return cleanBase ? `${cleanBase}${cleanPath}` : cleanPath;
}

export function resolveRouteTier(
  pathname: string,
  currentApp: TargetApp,
  userRole?: string,
  origins: { readonly web: string; readonly frontend: string } = DEFAULT_APP_ORIGINS
): RouteResolutionResult {
  const entry = findRouteTierEntry(pathname);
  if (!entry) {
    return {
      ok: true,
      status: 'ALLOW',
      data: {
        entry: {
          path: pathname,
          classification: currentApp === 'white-caves-web' ? 'PUBLIC' : 'INTERNAL',
          targetApp: currentApp,
          description: 'Unclassified fallback route',
        },
      },
    };
  }

  if (entry.classification === 'CONFIDENTIAL' && !canAccessConfidentialRoute(userRole)) {
    return {
      ok: false,
      status: 'FORBIDDEN_CONFIDENTIAL',
      data: { entry },
      error: 'Access denied: CONFIDENTIAL routes are restricted to MD-01.',
    };
  }

  if (entry.targetApp !== currentApp) {
    return {
      ok: true,
      status: entry.targetApp === 'white-caves-web' ? 'REDIRECT_WEB' : 'REDIRECT_FRONTEND',
      data: {
        entry,
        targetUrl: buildCrossAppRedirectUrl(entry.targetApp, pathname, origins),
      },
    };
  }

  return {
    ok: true,
    status: 'ALLOW',
    data: { entry },
  };
}
