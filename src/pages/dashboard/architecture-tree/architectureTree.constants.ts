/**
 * @file src/pages/dashboard/architecture-tree/architectureTree.constants.ts
 * @description Constants and filter options for /dashboard/architecture-tree
 * @compliance AEG-042 (< 350 lines), AEG-057 (Constants/Logic separation)
 */

export type ArchitectureBranchFilter = 'ALL' | 'THE_HUB' | 'AICC_SANCTUM' | 'SHARED_ONLY';

export const ARCHITECTURE_BRANCH_OPTIONS: readonly {
  readonly id: ArchitectureBranchFilter;
  readonly label: string;
}[] = [
  { id: 'ALL', label: 'All Nodes' },
  { id: 'THE_HUB', label: 'The Hub (HQ)' },
  { id: 'AICC_SANCTUM', label: 'AICC-Sanctum (AI)' },
  { id: 'SHARED_ONLY', label: 'Shared Diamond (s=true)' },
] as const;

export const ARCHITECTURE_LEVEL_OPTIONS = [1, 2, 3, 4, 5] as const;

export const DAG_LAYOUT_CONFIG = {
  rankdir: 'TB' as const,
  nodesep: 40,
  ranksep: 80,
  nodeWidth: 270,
  nodeHeight: 74,
} as const;
