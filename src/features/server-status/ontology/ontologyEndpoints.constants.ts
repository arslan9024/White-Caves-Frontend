/**
 * @file src/features/server-status/ontology/ontologyEndpoints.constants.ts
 * @description Canonical API endpoint constants for Ontology actor mobility and node queries.
 * @governance AEG-042 (< 350 lines), AEG-058 (Zero Hardcoded Values)
 */

export const ONTOLOGY_ACTOR_MOBILITY_ENDPOINT = '/api/aegis/ontology/actors/mobility' as const;

const ONTOLOGY_ACTORS_BASE_ENDPOINT = '/api/aegis/ontology/actors' as const;

const ONTOLOGY_MOBILITY_HISTORY_SUFFIX = 'mobility-history' as const;

export const ONTOLOGY_NODES_ENDPOINT = '/api/ontology/nodes' as const;

export function ontologyActorMobilityHistoryEndpoint(actorId: string): string {
  return `${ONTOLOGY_ACTORS_BASE_ENDPOINT}/${encodeURIComponent(actorId)}/${ONTOLOGY_MOBILITY_HISTORY_SUFFIX}`;
}
