/**
 * @file shared/domain/whiteCavesMasterTree.types.ts
 * @description Type definitions for the White Caves Master Domain Tree
 * @compliance AEG-042 (< 350 lines), AEG-057 (Constants/Data/Logic Separation)
 */

export type Level2ContainerId =
  'DEPARTMENTS' | 'ROLES' | 'EMPLOYEES' | 'PROPERTIES' | 'STAKEHOLDERS' | 'LEADS' | 'DEALS';

export type DomainTreeStereotype =
  'ROOT' | 'BRANCH' | 'REGISTRY_CONTAINER' | 'DOMAIN_ENTITY' | 'TIER_NODE';

export interface DomainTreeNode {
  readonly id: string;
  readonly name: string;
  readonly level: 0 | 1 | 2 | 3 | 4;
  readonly stereotype: DomainTreeStereotype;
  readonly parentIds: readonly string[];
  readonly childIds: readonly string[];
}
