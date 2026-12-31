import type {
  LegacyRouteMapping,
  OntologyBranch,
  RoleSubdomain,
  SubdomainPolicy,
} from './subdomainOntology.types';

export const VALID_ONTOLOGY_BRANCHES: readonly OntologyBranch[] = [
  'aicc-sanctum',
  'white-caves-hq',
];

export const SUBDOMAIN_MATRIX: Readonly<Record<RoleSubdomain, SubdomainPolicy>> = {
  md: {
    subdomain: 'md',
    role: 'MANAGING_DIRECTOR',
    allowedBranches: ['aicc-sanctum', 'white-caves-hq'],
    actorScope: 'ALL',
    defaultBranch: 'aicc-sanctum',
    defaultActorId: 'md-01',
    defaultTaskSlug: 'command-overview',
  },
  captain: {
    subdomain: 'captain',
    role: 'CAPTAIN',
    allowedBranches: ['white-caves-hq'],
    actorScope: 'SELF_AND_ASSIGNED_SUPERVISORS',
    defaultBranch: 'white-caves-hq',
    defaultActorId: 'captain-jerry',
    defaultTaskSlug: 'floor-xp-routing',
  },
  hunter: {
    subdomain: 'hunter',
    role: 'HUNTER',
    allowedBranches: ['white-caves-hq'],
    actorScope: 'SELF_ONLY',
    defaultBranch: 'white-caves-hq',
    defaultActorId: 'hunter-grant',
    defaultTaskSlug: 'inventory-scout',
  },
  employee: {
    subdomain: 'employee',
    role: 'EMPLOYEE',
    allowedBranches: ['white-caves-hq'],
    actorScope: 'SELF_AND_DEPARTMENT',
    defaultBranch: 'white-caves-hq',
    defaultActorId: 'employee-hub',
    defaultTaskSlug: 'daily-workspace',
  },
  landlord: {
    subdomain: 'landlord',
    role: 'LANDLORD',
    allowedBranches: ['white-caves-hq'],
    actorScope: 'SELF_ONLY',
    defaultBranch: 'white-caves-hq',
    defaultActorId: 'landlord-portal',
    defaultTaskSlug: 'portfolio-overview',
  },
  tenant: {
    subdomain: 'tenant',
    role: 'TENANT',
    allowedBranches: ['white-caves-hq'],
    actorScope: 'SELF_ONLY',
    defaultBranch: 'white-caves-hq',
    defaultActorId: 'tenant-portal',
    defaultTaskSlug: 'lease-dashboard',
  },
  seller: {
    subdomain: 'seller',
    role: 'SELLER',
    allowedBranches: ['white-caves-hq'],
    actorScope: 'SELF_ONLY',
    defaultBranch: 'white-caves-hq',
    defaultActorId: 'seller-portal',
    defaultTaskSlug: 'listing-analytics',
  },
  buyer: {
    subdomain: 'buyer',
    role: 'BUYER',
    allowedBranches: ['white-caves-hq'],
    actorScope: 'SELF_ONLY',
    defaultBranch: 'white-caves-hq',
    defaultActorId: 'buyer-portal',
    defaultTaskSlug: 'saved-properties',
  },
};

export const LEGACY_FLAT_ROUTE_MAP: Readonly<Record<string, LegacyRouteMapping>> = {
  '/md/command-center': {
    branch: 'aicc-sanctum',
    taskSlug: 'command-center',
  },
  '/employee/workspace': {
    branch: 'white-caves-hq',
    taskSlug: 'workspace',
  },
  '/tenancy-contract-studio': {
    branch: 'white-caves-hq',
    taskSlug: 'tenancy-contract-studio',
  },
  '/dashboard/aiams': {
    branch: 'aicc-sanctum',
    taskSlug: 'aiams-orchestration',
  },
  '/marketing': {
    branch: 'white-caves-hq',
    taskSlug: 'marketing',
  },
  '/sales': {
    branch: 'white-caves-hq',
    taskSlug: 'sales',
  },
  '/off-plan': {
    branch: 'white-caves-hq',
    taskSlug: 'off-plan',
  },
  '/documents': {
    branch: 'white-caves-hq',
    taskSlug: 'documents',
  },
  '/settings': {
    branch: 'white-caves-hq',
    taskSlug: 'settings',
  },
};
