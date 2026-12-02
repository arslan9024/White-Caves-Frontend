/**
 * SanctumHQContract.ts
 * Typed frontend mirror of WhiteCavesHQ (Root Singleton), AICCSanctum,
 * and BaseSystem<T> governance contracts under AEG-042.
 */

export type SystemHealthStatus = 'ONLINE' | 'DEGRADED' | 'OFFLINE';

export interface BaseSystemConfig {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly departmentCode?: string;
}

export interface BaseSystemSnapshot<TState = Record<string, unknown>> {
  readonly config: BaseSystemConfig;
  readonly status: SystemHealthStatus;
  readonly lastHeartbeatIso: string;
  readonly state: TState;
}

export interface AICCSanctumContract {
  readonly sanctumId: string;
  readonly cooActorId: 'AI-ZOE-COO';
  readonly mdActorId: 'MD-01';
  readonly activeDepartments: number;
  readonly maxDepartments: 12;
  readonly registeredSystems: readonly string[];
}

export interface WhiteCavesHQContract {
  readonly singletonId: 'WHITE-CAVES-HQ';
  readonly companyName: 'White Caves Real Estate LLC';
  readonly sanctum: AICCSanctumContract;
  readonly formulaModules: {
    readonly MESH_TOPOLOGY: 'formulas/MESH_TOPOLOGY.formulas.ts';
    readonly dubaiRealEstate: 'formulas/dubaiRealEstate.formulas.ts';
    readonly privacy: 'formulas/privacy.formulas.ts';
  };
  readonly seatCapBoundary: 13081;
}

export const DEFAULT_WHITE_CAVES_HQ_CONTRACT: WhiteCavesHQContract = {
  singletonId: 'WHITE-CAVES-HQ',
  companyName: 'White Caves Real Estate LLC',
  sanctum: {
    sanctumId: 'AICC-SANCTUM-01',
    cooActorId: 'AI-ZOE-COO',
    mdActorId: 'MD-01',
    activeDepartments: 12,
    maxDepartments: 12,
    registeredSystems: ['DMS', 'ERMS', 'TMS', 'DLD-EJARI-GATEWAY', 'WHATSAPP-ENGINE'],
  },
  formulaModules: {
    MESH_TOPOLOGY: 'formulas/MESH_TOPOLOGY.formulas.ts',
    dubaiRealEstate: 'formulas/dubaiRealEstate.formulas.ts',
    privacy: 'formulas/privacy.formulas.ts',
  },
  seatCapBoundary: 13081,
} as const;
