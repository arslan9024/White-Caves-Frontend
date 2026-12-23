export interface CouncilNode {
  id: string;
  name: string;
  role: string;
  latencyMs: number;
  health: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
}

export interface OpsTelemetryData {
  tokenSpendUsd: number;
  tokenBudgetUsd: number;
  lindaSimQueueDepth: number;
  lindaSimHealth: string;
  watchdogStatus: string;
  watchdogLastSweepIso: string;
}

export interface SanctumTelemetryPayload {
  council: CouncilNode[];
  meshCounts: {
    engineeringNodes: number;
    zoeAssistants: number;
    departments: number;
  };
  opsTelemetry: OpsTelemetryData;
}

export interface MeshNodeCell {
  id: string;
  deptCode: string;
  pool: 'ENGINEERING' | 'ZOE_ASSISTANT';
  label: string;
}
