/**
 * @file shared/domain/whiteCavesMasterTree.constants.ts
 * @description Canonical White Caves Master Domain Tree (Root -> Branches -> Level 2 Registries -> Level 3 Entities)
 * @compliance AEG-042 (< 350 lines), AEG-057 (Constants/Data/Logic Separation)
 */

import { TWELVE_SHARED_DEPARTMENTS } from './whiteCavesSharedDagTree';
import type { DomainTreeNode } from './whiteCavesMasterTree.types';

const DEPT_IDS = TWELVE_SHARED_DEPARTMENTS.map(d => d.id);

const DEPARTMENT_ENTITY_NODES: readonly DomainTreeNode[] = TWELVE_SHARED_DEPARTMENTS.map(dept => ({
  id: dept.id,
  name: `Floor ${dept.floor}: ${dept.name}`,
  level: 3,
  stereotype: 'DOMAIN_ENTITY',
  parentIds: ['DEPARTMENTS'],
  childIds: [],
}));

export const WHITE_CAVES_MASTER_TREE: readonly DomainTreeNode[] = [
  {
    id: 'WHITE_CAVES',
    name: 'White Caves',
    level: 0,
    stereotype: 'ROOT',
    parentIds: [],
    childIds: ['THE_HUB', 'AICC_SANCTUM'],
  },
  {
    id: 'THE_HUB',
    name: 'The Hub (HQ)',
    level: 1,
    stereotype: 'BRANCH',
    parentIds: ['WHITE_CAVES'],
    childIds: [
      'FLOOR_13_EXEC',
      'DEPARTMENTS',
      'ROLES',
      'EMPLOYEES',
      'PROPERTIES',
      'STAKEHOLDERS',
      'LEADS',
      'DEALS',
    ],
  },
  {
    id: 'AICC_SANCTUM',
    name: 'AICC-Sanctum',
    level: 1,
    stereotype: 'BRANCH',
    parentIds: ['WHITE_CAVES'],
    childIds: [
      'SOVEREIGN_COUNCIL',
      'DEPARTMENTS',
      'ROLES',
      'EMPLOYEES',
      'PROPERTIES',
      'STAKEHOLDERS',
      'LEADS',
      'DEALS',
    ],
  },
  {
    id: 'FLOOR_13_EXEC',
    name: 'Floor 13: Executive Office (MD)',
    level: 2,
    stereotype: 'TIER_NODE',
    parentIds: ['THE_HUB'],
    childIds: [],
  },
  {
    id: 'SOVEREIGN_COUNCIL',
    name: 'Sovereign Council (AI Zoe COO)',
    level: 2,
    stereotype: 'TIER_NODE',
    parentIds: ['AICC_SANCTUM'],
    childIds: [],
  },
  {
    id: 'DEPARTMENTS',
    name: 'Departments (12 Shared Floors)',
    level: 2,
    stereotype: 'REGISTRY_CONTAINER',
    parentIds: ['THE_HUB', 'AICC_SANCTUM'],
    childIds: DEPT_IDS,
  },
  {
    id: 'ROLES',
    name: 'Roles & RBAC',
    level: 2,
    stereotype: 'REGISTRY_CONTAINER',
    parentIds: ['THE_HUB', 'AICC_SANCTUM'],
    childIds: [],
  },
  {
    id: 'EMPLOYEES',
    name: 'Employees & AI Workforce',
    level: 2,
    stereotype: 'REGISTRY_CONTAINER',
    parentIds: ['THE_HUB', 'AICC_SANCTUM'],
    childIds: [],
  },
  {
    id: 'PROPERTIES',
    name: 'Properties & Inventory',
    level: 2,
    stereotype: 'REGISTRY_CONTAINER',
    parentIds: ['THE_HUB', 'AICC_SANCTUM'],
    childIds: [],
  },
  {
    id: 'STAKEHOLDERS',
    name: 'Stakeholders (Clients, Landlords, Hunters)',
    level: 2,
    stereotype: 'REGISTRY_CONTAINER',
    parentIds: ['THE_HUB', 'AICC_SANCTUM'],
    childIds: [],
  },
  {
    id: 'LEADS',
    name: 'Leads & Pipeline',
    level: 2,
    stereotype: 'REGISTRY_CONTAINER',
    parentIds: ['THE_HUB', 'AICC_SANCTUM'],
    childIds: [],
  },
  {
    id: 'DEALS',
    name: 'Deals & Ejari/DLD',
    level: 2,
    stereotype: 'REGISTRY_CONTAINER',
    parentIds: ['THE_HUB', 'AICC_SANCTUM'],
    childIds: [],
  },
  ...DEPARTMENT_ENTITY_NODES,
];
