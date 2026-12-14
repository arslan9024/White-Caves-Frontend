// White-Caves-Frontend/src/domains/aiams/aiams.queries.ts (< 350 lines | AEG-041 & AEG-042)
export interface AiamsDepartmentSummary {
  readonly code: string;
  readonly floor: number;
  readonly name: string;
  readonly activeNodes: number;
}

export interface AiamsSupervisorNode {
  readonly code: string;
  readonly title: string;
  readonly floor: number;
  readonly leadName: string;
}

export interface AiamsMeshPayload {
  readonly auroraStatus: string;
  readonly auroraBenchMs: number;
  readonly departments: readonly AiamsDepartmentSummary[];
  readonly supervisors: readonly AiamsSupervisorNode[];
}

export async function fetchAiamsMesh(): Promise<AiamsMeshPayload> {
  const res = await fetch('/api/aegis/aiams/mesh');
  if (!res.ok) throw new Error(`AIAMS_MESH_FETCH_FAILED:${res.status}`);
  return (await res.json()) as AiamsMeshPayload;
}
