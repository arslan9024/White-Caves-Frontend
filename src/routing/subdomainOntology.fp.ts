import {
  LEGACY_FLAT_ROUTE_MAP,
  SUBDOMAIN_MATRIX,
  VALID_ONTOLOGY_BRANCHES,
} from './subdomainOntology.constants';
import type {
  BranchAccessResult,
  OntologyBranch,
  OntologyRouteParams,
  ParsedOntologyPath,
  RoleSubdomain,
  SubdomainPolicy,
} from './subdomainOntology.types';

const ROLE_SUBDOMAINS: readonly RoleSubdomain[] = ['md', 'captain', 'hunter', 'employee'];

function isRoleSubdomain(value: string): value is RoleSubdomain {
  return (ROLE_SUBDOMAINS as readonly string[]).includes(value);
}

function isOntologyBranch(value: string): value is OntologyBranch {
  return (VALID_ONTOLOGY_BRANCHES as readonly string[]).includes(value);
}

/**
 * Resolves the active RoleSubdomain from `window.location.hostname`
 * with local dev query fallback `?portal=md|captain|hunter|employee`.
 */
export function resolveRoleSubdomain(hostname: string, search = ''): RoleSubdomain {
  const params = new URLSearchParams(search);
  const queryPortal = params.get('portal')?.trim().toLowerCase() ?? '';
  if (isRoleSubdomain(queryPortal)) {
    return queryPortal;
  }

  const normalizedHost = hostname.trim().toLowerCase();
  const firstLabel = normalizedHost.split('.')[0] ?? '';
  if (isRoleSubdomain(firstLabel)) {
    return firstLabel;
  }

  if (normalizedHost === 'localhost' || normalizedHost === '127.0.0.1') {
    return 'md';
  }

  return 'employee';
}

/**
 * Returns the governance policy for a given RoleSubdomain.
 */
export function getSubdomainPolicy(subdomain: RoleSubdomain): SubdomainPolicy {
  return SUBDOMAIN_MATRIX[subdomain];
}

/**
 * Builds a canonical nested ontology path: `/{branch}/{actorId}/{taskSlug}`.
 */
export function buildOntologyPath(params: OntologyRouteParams): string {
  const cleanActor = encodeURIComponent(params.actorId.trim());
  const cleanTask = encodeURIComponent(params.taskSlug.trim());
  return `/${params.branch}/${cleanActor}/${cleanTask}`;
}

/**
 * Parses a pathname into `{ branch, actorId, taskSlug, restPath }` if it matches
 * `/{aicc-sanctum | white-caves-hq}/{actorId}/{taskSlug}/*`.
 */
export function parseOntologyPath(pathname: string): ParsedOntologyPath | null {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length < 3) {
    return null;
  }

  const [branchRaw, actorRaw, taskRaw, ...rest] = segments;
  if (!isOntologyBranch(branchRaw)) {
    return null;
  }

  return {
    branch: branchRaw,
    actorId: decodeURIComponent(actorRaw),
    taskSlug: decodeURIComponent(taskRaw),
    restPath: rest.length > 0 ? `/${rest.join('/')}` : '',
  };
}

/**
 * Enforces branch access rules for the active subdomain.
 * Redirects `hunter` and `employee` away from `/aicc-sanctum` to `/white-caves-hq/{actorId}/{defaultTask}`.
 */
export function evaluateBranchAccess(
  subdomain: RoleSubdomain,
  pathname: string
): BranchAccessResult {
  const policy = getSubdomainPolicy(subdomain);
  const parsed = parseOntologyPath(pathname);

  if (!parsed) {
    return { allowed: true, redirectTo: null };
  }

  if ((policy.allowedBranches as readonly string[]).includes(parsed.branch)) {
    return { allowed: true, redirectTo: null };
  }

  const targetActor = parsed.actorId || policy.defaultActorId;
  const redirectTo = buildOntologyPath({
    branch: policy.defaultBranch,
    actorId: targetActor,
    taskSlug: policy.defaultTaskSlug,
  });

  return {
    allowed: false,
    redirectTo,
    reason: `Subdomain '${subdomain}' is restricted from branch '${parsed.branch}'.`,
  };
}

/**
 * Maps legacy flat routes (e.g. `/tenancy-contract-studio`, `/dashboard/aiams`)
 * to their canonical `/{branch}/{actorId}/{taskSlug}` equivalent.
 */
export function resolveLegacyFlatRoute(pathname: string, subdomain: RoleSubdomain): string | null {
  const normalized =
    pathname.endsWith('/') && pathname.length > 1 ? pathname.slice(0, -1) : pathname;

  const mapping = LEGACY_FLAT_ROUTE_MAP[normalized];
  if (!mapping) {
    return null;
  }

  const policy = getSubdomainPolicy(subdomain);
  const effectiveBranch = (policy.allowedBranches as readonly string[]).includes(mapping.branch)
    ? mapping.branch
    : policy.defaultBranch;

  return buildOntologyPath({
    branch: effectiveBranch,
    actorId: policy.defaultActorId,
    taskSlug: mapping.taskSlug,
  });
}
