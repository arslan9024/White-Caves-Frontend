import type {
  MeshNodeCell,
  OpsTelemetryData,
  SanctumTelemetryPayload,
} from './sanctumTelemetry.types';

export { SANCTUM_TELEMETRY_ENDPOINT } from './sanctumSelectors.constants';

export const SANCTUM_FALLBACK_TELEMETRY: SanctumTelemetryPayload = {
  council: [
    {
      id: 'zoe',
      name: 'Zoe (COO)',
      role: 'Chief Operating Officer',
      latencyMs: 42,
      health: 'ONLINE',
    },
    {
      id: 'aegis',
      name: 'Aegis-Sterling',
      role: 'Sovereign Architect',
      latencyMs: 38,
      health: 'ONLINE',
    },
    { id: 'aurora', name: 'Aurora', role: 'Design & UX Lead', latencyMs: 51, health: 'ONLINE' },
    { id: 'linda', name: 'Linda', role: 'SIM & WhatsApp Ops', latencyMs: 64, health: 'ONLINE' },
    { id: 'gwynne', name: 'Gwynne', role: 'Git & Release Ops', latencyMs: 29, health: 'ONLINE' },
    { id: 'orion', name: 'Orion', role: 'DevOps & Runtime', latencyMs: 33, health: 'ONLINE' },
    { id: 'diana', name: 'Diana', role: 'Campaigns & Outreach', latencyMs: 47, health: 'ONLINE' },
  ],
  meshCounts: {
    engineeringNodes: 108,
    zoeAssistants: 120,
    departments: 12,
  },
  opsTelemetry: {
    tokenSpendUsd: 14.82,
    tokenBudgetUsd: 50.0,
    lindaSimQueueDepth: 3,
    lindaSimHealth: 'HEALTHY',
    watchdogStatus: 'ACTIVE',
    watchdogLastSweepIso: '2026-12-23T00:00:00.000Z',
  },
};

export function computeTokenSpendPct(ops: OpsTelemetryData): number {
  if (!ops.tokenBudgetUsd || ops.tokenBudgetUsd <= 0) return 0;
  return Math.min(100, Math.round((ops.tokenSpendUsd / ops.tokenBudgetUsd) * 100));
}

export function buildMeshTopologyNodes(deptFilter: string): MeshNodeCell[] {
  const nodes: MeshNodeCell[] = [];
  for (let d = 1; d <= 12; d += 1) {
    const deptCode = `DEPT-${String(d).padStart(2, '0')}`;
    if (deptFilter !== 'ALL' && deptFilter !== deptCode) continue;
    for (let e = 1; e <= 9; e += 1) {
      nodes.push({
        id: `ENG-${d}-${e}`,
        deptCode,
        pool: 'ENGINEERING',
        label: `E${d}.${e}`,
      });
    }
    for (let z = 1; z <= 10; z += 1) {
      nodes.push({
        id: `ZOE-${d}-${z}`,
        deptCode,
        pool: 'ZOE_ASSISTANT',
        label: `Z${d}.${z}`,
      });
    }
  }
  return nodes;
}
