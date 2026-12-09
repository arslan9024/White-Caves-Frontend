/**
 * tmsJobSync.ts — Deterministic 12-Task-Per-Seat TMS Generator
 *
 * Maps locked job responsibilities (Zoe -> 12 Directors -> 108 Managers -> 1,296 AMGRs -> 5,832 Active Supervisors)
 * into 12 standardized TMS tasks per active seat (4 Daily, 4 Weekly, 4 Monthly).
 * Skips VACANT Level 4 Supervisor slots (0 tasks dispatched).
 */
import type { OrganogramTier } from '../../../../../shared/contracts/rbacPermissions.constants';
import {
  ZOE_COO_JOB_RESPONSIBILITIES,
  DIRECTOR_JOB_RESPONSIBILITIES,
  MANAGER_JOB_RESPONSIBILITIES,
  ASSISTANT_MANAGER_JOB_RESPONSIBILITIES,
} from './jobResponsibilities.data';
import { buildOrganogram5TierNodes } from './organogram5Tier';

export type TmsCadence = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export interface TmsSyncedTask {
  readonly taskId: string;
  readonly seatCode: string;
  readonly tier: OrganogramTier;
  readonly deptCode: string;
  readonly cadence: TmsCadence;
  readonly slotNumber: number;
  readonly title: string;
  readonly responsibilityRef: string;
}

const CADENCE_SLOTS: readonly { cadence: TmsCadence; label: string }[] = [
  { cadence: 'DAILY', label: 'Daily Core Execution' },
  { cadence: 'DAILY', label: 'Daily SLA & Queue Check' },
  { cadence: 'DAILY', label: 'Daily Telemetry & Routing Sync' },
  { cadence: 'DAILY', label: 'Daily Escalation & Exception Review' },
  { cadence: 'WEEKLY', label: 'Weekly KPI & Deliverable Rollup' },
  { cadence: 'WEEKLY', label: 'Weekly Subtree & Peer Alignment' },
  { cadence: 'WEEKLY', label: 'Weekly Quality & Accuracy Audit' },
  { cadence: 'WEEKLY', label: 'Weekly Bottleneck & Capacity Review' },
  { cadence: 'MONTHLY', label: 'Monthly Statutory & Compliance Gate' },
  { cadence: 'MONTHLY', label: 'Monthly Performance & Ranking Review' },
  { cadence: 'MONTHLY', label: 'Monthly SOP & Process Optimization' },
  { cadence: 'MONTHLY', label: 'Monthly Executive Strategy Briefing' },
];

function buildTwelveTasksForSeat(
  seatCode: string,
  tier: OrganogramTier,
  deptCode: string,
  deliverables: readonly string[]
): TmsSyncedTask[] {
  const tasks: TmsSyncedTask[] = [];
  for (let i = 0; i < 12; i++) {
    const slot = CADENCE_SLOTS[i];
    const ref = deliverables[i % deliverables.length] ?? `${seatCode} Core Responsibility`;
    tasks.push({
      taskId: `TMS-${seatCode}-${String(i + 1).padStart(2, '0')}`,
      seatCode,
      tier,
      deptCode,
      cadence: slot.cadence,
      slotNumber: i + 1,
      title: `${slot.label} — ${seatCode}`,
      responsibilityRef: ref,
    });
  }
  return tasks;
}

export function generateTmsTasksForLevels0To3(): TmsSyncedTask[] {
  const tasks: TmsSyncedTask[] = [];

  const zoeDeliverables = [
    ...ZOE_COO_JOB_RESPONSIBILITIES.dailyCadence,
    ...ZOE_COO_JOB_RESPONSIBILITIES.weeklyCadence,
    ...ZOE_COO_JOB_RESPONSIBILITIES.escalationAuthority,
  ];
  tasks.push(...buildTwelveTasksForSeat('ZOE-COO', 'LEVEL_0_ZOE', 'DEPT-01..DEPT-12', zoeDeliverables));

  for (const dir of Object.values(DIRECTOR_JOB_RESPONSIBILITIES)) {
    tasks.push(...buildTwelveTasksForSeat(dir.dirCode, 'LEVEL_1_DIRECTOR', dir.deptCode, dir.coreDeliverables));
  }

  for (const mgr of Object.values(MANAGER_JOB_RESPONSIBILITIES)) {
    tasks.push(...buildTwelveTasksForSeat(mgr.mgrCode, 'LEVEL_2_MANAGER', mgr.deptCode, mgr.coreDeliverables));
  }

  for (const amgr of Object.values(ASSISTANT_MANAGER_JOB_RESPONSIBILITIES)) {
    tasks.push(...buildTwelveTasksForSeat(amgr.amgrCode, 'LEVEL_3_AMGR', amgr.deptCode, amgr.coreDeliverables));
  }

  return tasks;
}

export function generateTmsTasksForAllActiveSeats(): TmsSyncedTask[] {
  const tasks = generateTmsTasksForLevels0To3();
  const nodes = buildOrganogram5TierNodes();

  for (const node of nodes) {
    if (node.level === 4 && node.status === 'ACTIVE') {
      tasks.push(
        ...buildTwelveTasksForSeat(node.id, 'LEVEL_4_SUPERVISOR', node.deptCode, [
          `Execute frontline ${node.deptCode} supervisor workflow for ${node.id}`,
        ])
      );
    }
  }

  return tasks;
}
