/**
 * organogram5Tier.ts — 5-Tier 1-12-108-1296-11664 Hierarchy (13,081 Nodes)
 *
 * Level 0: Zoe (1 ACTIVE)
 * Level 1: Directors (12 ACTIVE)
 * Level 2: Managers (108 ACTIVE)
 * Level 3: Assistant Managers / AMGR (1,296 ACTIVE)
 * Level 4: Supervisors (11,664 total: 5,832 ACTIVE / 5,832 VACANT [Open])
 *   - Paired AMGR distribution: odd AMGR index = 5 Active / 4 Vacant, even AMGR index = 4 Active / 5 Vacant.
 */
import type { OrganogramSlotStatus, OrganogramTier } from '../../../../../shared/contracts/rbacPermissions.constants';
import { LOCKED_12_DEPARTMENTS } from './lockedDepartments';
import { LOCKED_108_MANAGERS } from './lockedManagers';

export interface Organogram5TierNode {
  readonly id: string;
  readonly parentId: string | null;
  readonly tier: OrganogramTier;
  readonly level: 0 | 1 | 2 | 3 | 4;
  readonly deptCode: string;
  readonly label: string;
  readonly status: OrganogramSlotStatus;
}

export function buildOrganogram5TierNodes(): Organogram5TierNode[] {
  const nodes: Organogram5TierNode[] = [
    {
      id: 'MD-01.ZOE',
      parentId: null,
      tier: 'LEVEL_0_ZOE',
      level: 0,
      deptCode: 'DEPT-01..DEPT-12',
      label: 'AI Zoe (COO)',
      status: 'ACTIVE',
    },
  ];

  for (const dept of LOCKED_12_DEPARTMENTS) {
    const dirId = `MD-01.${dept.dirCode}`;
    nodes.push({
      id: dirId,
      parentId: 'MD-01.ZOE',
      tier: 'LEVEL_1_DIRECTOR',
      level: 1,
      deptCode: dept.deptCode,
      label: `${dept.directorName} (${dept.name})`,
      status: 'ACTIVE',
    });

    const deptManagers = LOCKED_108_MANAGERS.filter(m => m.deptCode === dept.deptCode);
    for (const mgr of deptManagers) {
      const mgrId = `${dirId}.${mgr.mgrCode}`;
      nodes.push({
        id: mgrId,
        parentId: dirId,
        tier: 'LEVEL_2_MANAGER',
        level: 2,
        deptCode: dept.deptCode,
        label: `${mgr.mgrCode} — ${mgr.roleTitle}`,
        status: 'ACTIVE',
      });

      for (let amIdx = 1; amIdx <= 12; amIdx++) {
        const amCode = `AM-${String(amIdx).padStart(2, '0')}`;
        const amId = `${mgrId}.${amCode}`;
        nodes.push({
          id: amId,
          parentId: mgrId,
          tier: 'LEVEL_3_AMGR',
          level: 3,
          deptCode: dept.deptCode,
          label: `${amCode} (${mgr.mgrCode})`,
          status: 'ACTIVE',
        });

        // Odd AMGR index = 5 Active / 4 Vacant; Even AMGR index = 4 Active / 5 Vacant
        const activeCount = amIdx % 2 === 1 ? 5 : 4;
        for (let supIdx = 1; supIdx <= 9; supIdx++) {
          const supCode = `SUP-${String(supIdx).padStart(2, '0')}`;
          const status: OrganogramSlotStatus = supIdx <= activeCount ? 'ACTIVE' : 'VACANT';
          nodes.push({
            id: `${amId}.${supCode}`,
            parentId: amId,
            tier: 'LEVEL_4_SUPERVISOR',
            level: 4,
            deptCode: dept.deptCode,
            label: status === 'VACANT' ? `${supCode} [Open]` : `${supCode} Active`,
            status,
          });
        }
      }
    }
  }

  return nodes;
}

export function summarizeOrganogram5Tier(nodes: readonly Organogram5TierNode[]) {
  const byLevel = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
  let l4Active = 0;
  let l4Vacant = 0;
  for (const n of nodes) {
    byLevel[n.level]++;
    if (n.level === 4) {
      if (n.status === 'ACTIVE') l4Active++;
      else l4Vacant++;
    }
  }
  return { total: nodes.length, byLevel, l4Active, l4Vacant };
}
