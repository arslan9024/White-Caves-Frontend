export type EmployeeSubType = 'agent' | 'md' | 'captain' | 'hunter';

export type RoleSubdomain =
  'md' | 'employee' | 'captain' | 'hunter' | 'landlord' | 'tenant' | 'seller' | 'buyer';

export type OntologyBranch = 'aicc-sanctum' | 'white-caves-hq';

export type SubdomainRole =
  | 'MANAGING_DIRECTOR'
  | 'CAPTAIN'
  | 'HUNTER'
  | 'EMPLOYEE'
  | 'LANDLORD'
  | 'TENANT'
  | 'SELLER'
  | 'BUYER';

export type ActorScope =
  'ALL' | 'SELF_AND_ASSIGNED_SUPERVISORS' | 'SELF_ONLY' | 'SELF_AND_DEPARTMENT';

export interface SubdomainPolicy {
  readonly subdomain: RoleSubdomain;
  readonly role: SubdomainRole;
  readonly allowedBranches: readonly OntologyBranch[];
  readonly actorScope: ActorScope;
  readonly defaultBranch: OntologyBranch;
  readonly defaultActorId: string;
  readonly defaultTaskSlug: string;
}

export interface OntologyRouteParams {
  readonly branch: OntologyBranch;
  readonly actorId: string;
  readonly taskSlug: string;
}

export interface ParsedOntologyPath extends OntologyRouteParams {
  readonly restPath: string;
}

export interface BranchAccessResult {
  readonly allowed: boolean;
  readonly redirectTo: string | null;
  readonly reason?: string;
}

export interface LegacyRouteMapping {
  readonly branch: OntologyBranch;
  readonly taskSlug: string;
}
