/**
 * lockedResponsibilities.ts — Immutable Canonical 369 Deliverables (121 AI Employees)
 *
 * LOCKED: Enforces 1 COO (9 tasks) + 12 Directors (36 deliverables) + 108 Managers (324 deliverables) = 369 total.
 */
import {
  ZOE_COO_JOB_RESPONSIBILITIES,
  DIRECTOR_JOB_RESPONSIBILITIES,
  MANAGER_JOB_RESPONSIBILITIES,
} from './jobResponsibilities.data.ts';

export interface LockedResponsibilityEntry {
  readonly seatCode: string;
  readonly tier: 'COO' | 'DIRECTOR' | 'MANAGER';
  readonly deptCode: string;
  readonly roleTitle: string;
  readonly numberedTasks: readonly string[];
}

function buildLockedResponsibilities(): readonly LockedResponsibilityEntry[] {
  const entries: LockedResponsibilityEntry[] = [];

  const zoeRaw = [
    ...ZOE_COO_JOB_RESPONSIBILITIES.dailyCadence,
    ...ZOE_COO_JOB_RESPONSIBILITIES.weeklyCadence,
    ...ZOE_COO_JOB_RESPONSIBILITIES.escalationAuthority,
  ];
  entries.push(
    Object.freeze({
      seatCode: 'ZOE-COO',
      tier: 'COO',
      deptCode: 'DEPT-01..DEPT-12',
      roleTitle: 'Chief Operating Officer & AICC-Sanctum Commander',
      numberedTasks: Object.freeze(zoeRaw.map((t, i) => `${i + 1}. ${t}`)),
    })
  );

  for (const dir of Object.values(DIRECTOR_JOB_RESPONSIBILITIES)) {
    entries.push(
      Object.freeze({
        seatCode: dir.dirCode,
        tier: 'DIRECTOR',
        deptCode: dir.deptCode,
        roleTitle: `${dir.directorName} (${dir.deptCode})`,
        numberedTasks: Object.freeze(dir.coreDeliverables.map((t, i) => `${i + 1}. ${t}`)),
      })
    );
  }

  for (const mgr of Object.values(MANAGER_JOB_RESPONSIBILITIES)) {
    entries.push(
      Object.freeze({
        seatCode: mgr.mgrCode,
        tier: 'MANAGER',
        deptCode: mgr.deptCode,
        roleTitle: mgr.roleTitle,
        numberedTasks: Object.freeze(mgr.coreDeliverables.map((t, i) => `${i + 1}. ${t}`)),
      })
    );
  }

  return Object.freeze(entries);
}

export const LOCKED_121_RESPONSIBILITIES: readonly LockedResponsibilityEntry[] =
  buildLockedResponsibilities();

export const LOCKED_TOTAL_DELIVERABLES = 369 as const;
