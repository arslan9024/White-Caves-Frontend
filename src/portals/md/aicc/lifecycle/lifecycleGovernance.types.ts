/**
 * @file lifecycleGovernance.types.ts
 * @description Canonical types for DEPT-09 Root-to-Leaf Lifecycle Governance UI.
 */

export type LifecycleStage =
  'CREATED' | 'VALIDATED' | 'ACTIVE' | 'PAUSED_BLOCKED' | 'COMPLETED' | 'ARCHIVED' | 'TERMINATED';

export interface LifecycleNode {
  readonly id: string;
  readonly parentId: string | null;
  readonly rootId: string;
  readonly actorId: string;
  readonly stage: LifecycleStage;
  readonly ownScore: number;
}

export interface LifecycleTopologyResult {
  readonly ok: boolean;
  readonly status: string;
  readonly nodes: readonly LifecycleNode[];
  readonly error?: string;
}
