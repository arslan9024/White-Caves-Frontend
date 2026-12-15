/**
 * @file src/utils/ontologyApi.fp.ts
 * @description Live API client for /api/aegis/ontology/* using ports.manifest.json
 * @compliance AEG-042 (< 350 lines), AEG-046 (Hybrid OOP/FP), AEG-057 (No hardcoded ports)
 */
import portsManifest from '../../ports.manifest.json';

export type OntologyBranch = 'THE_HUB' | 'AICC_SANCTUM' | 'SHARED';

export type ObjectStereotype =
  'ROOT' | 'BRANCH' | 'REGISTRY_CONTAINER' | 'DOMAIN_ENTITY' | 'TIER_NODE';

export interface OntologyObjectNode {
  readonly id: string;
  readonly name: string;
  readonly level: 0 | 1 | 2 | 3 | 4;
  readonly stereotype: ObjectStereotype;
  readonly parentIds: readonly string[];
  readonly childIds: readonly string[];
  readonly maskedFields?: readonly string[];
}

export interface OntologyActorNode {
  readonly id: string;
  readonly name: string;
  readonly actorType: string;
  readonly branch: OntologyBranch;
  readonly departmentId: string;
  readonly userRoleId: string;
  readonly jobRoleId: string;
  readonly privacyClearanceTier: 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL';
  readonly progressiveUnlockStatus?: 'LOCKED' | 'PARTIAL' | 'UNLOCKED';
}

export interface OntologyActionNode {
  readonly id: string;
  readonly name: string;
  readonly actionType: 'RUP_TASK' | 'FIFO_QUEUE_ITEM' | 'COMMAND' | 'DOMAIN_EVENT';
  readonly initiatorActorRoles: readonly string[];
  readonly targetObjectId: string;
  readonly guardrailRules: readonly string[];
  readonly auditEventOutput: string;
}

export interface OntologySummary {
  readonly objectCount: number;
  readonly actorCount: number;
  readonly actionCount: number;
  readonly healthParity: 'SYNCED' | 'DEGRADED';
  readonly updatedAt: string;
}

const ONTOLOGY_API_BASE = `http://localhost:${portsManifest.ports.server}/api/aegis/ontology`;

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${ONTOLOGY_API_BASE}${path}`);
  if (!response.ok) {
    throw new Error(`Ontology API error (${response.status}): ${path}`);
  }
  return response.json() as Promise<T>;
}

export function fetchOntologySummary(): Promise<OntologySummary> {
  return fetchJson<OntologySummary>('/summary');
}

export async function fetchOntologyObjects(): Promise<OntologyObjectNode[]> {
  const data = await fetchJson<{ objects: OntologyObjectNode[] }>('/objects');
  return data.objects;
}

export async function fetchOntologyActors(
  branch?: 'ALL' | 'THE_HUB' | 'AICC_SANCTUM'
): Promise<OntologyActorNode[]> {
  const query = branch && branch !== 'ALL' ? `?branch=${encodeURIComponent(branch)}` : '';
  const data = await fetchJson<{ actors: OntologyActorNode[] }>(`/actors${query}`);
  return data.actors;
}

export async function fetchOntologyActions(): Promise<OntologyActionNode[]> {
  const data = await fetchJson<{ actions: OntologyActionNode[] }>('/actions');
  return data.actions;
}
