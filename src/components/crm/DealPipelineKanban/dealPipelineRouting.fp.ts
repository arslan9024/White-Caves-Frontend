import type {
  DealPipelineCategory,
  DealStageId,
  PipelineDeal,
  PipelineSupervisorRoute,
} from './dealPipeline.types';

/**
 * 1.1 Canonical 9-pipeline supervisor routing table for DEPT-05 (Sales, Services & Operations).
 */
export const DEAL_PIPELINE_SUPERVISOR_ROUTES: Readonly<
  Record<DealPipelineCategory, PipelineSupervisorRoute>
> = {
  PRIMARY_OFF_PLAN_RESIDENTIAL: {
    category: 'PRIMARY_OFF_PLAN_RESIDENTIAL',
    supervisorId: 'ZOE-SUP-05-01',
    supervisorName: 'Layla Al-Mansoor',
    supervisorHandle: '@Layla',
    assistantManagerId: 'ZOE-AMGR-05-01',
    managerId: 'ZOE-MGR-05-01',
    directorId: 'ZOE-DIR-05',
    departmentCode: 'DEPT-05',
    handoffDepartments: ['DEPT-10', 'DEPT-11'],
  },
  PRIMARY_READY_RESIDENTIAL: {
    category: 'PRIMARY_READY_RESIDENTIAL',
    supervisorId: 'ZOE-SUP-05-02',
    supervisorName: 'Yasmin Al-Suwaidi',
    supervisorHandle: '@Yasmin',
    assistantManagerId: 'ZOE-AMGR-05-02',
    managerId: 'ZOE-MGR-05-02',
    directorId: 'ZOE-DIR-05',
    departmentCode: 'DEPT-05',
    handoffDepartments: ['DEPT-01', 'DEPT-11'],
  },
  SECONDARY_READY_RESIDENTIAL: {
    category: 'SECONDARY_READY_RESIDENTIAL',
    supervisorId: 'ZOE-SUP-05-03',
    supervisorName: 'Nadia Al-Hashimi',
    supervisorHandle: '@Nadia',
    assistantManagerId: 'ZOE-AMGR-05-03',
    managerId: 'ZOE-MGR-05-03',
    directorId: 'ZOE-DIR-05',
    departmentCode: 'DEPT-05',
    handoffDepartments: ['DEPT-10', 'DEPT-11'],
  },
  PRIMARY_OFF_PLAN_COMMERCIAL: {
    category: 'PRIMARY_OFF_PLAN_COMMERCIAL',
    supervisorId: 'ZOE-SUP-05-04',
    supervisorName: 'Samira Al-Maktoum',
    supervisorHandle: '@Samira',
    assistantManagerId: 'ZOE-AMGR-05-04',
    managerId: 'ZOE-MGR-05-04',
    directorId: 'ZOE-DIR-05',
    departmentCode: 'DEPT-05',
    handoffDepartments: ['DEPT-10', 'DEPT-11'],
  },
  PRIMARY_READY_COMMERCIAL: {
    category: 'PRIMARY_READY_COMMERCIAL',
    supervisorId: 'ZOE-SUP-05-05',
    supervisorName: 'Dalia Al-Qasimi',
    supervisorHandle: '@Dalia',
    assistantManagerId: 'ZOE-AMGR-05-05',
    managerId: 'ZOE-MGR-05-05',
    directorId: 'ZOE-DIR-05',
    departmentCode: 'DEPT-05',
    handoffDepartments: ['DEPT-01', 'DEPT-10'],
  },
  SECONDARY_READY_COMMERCIAL: {
    category: 'SECONDARY_READY_COMMERCIAL',
    supervisorId: 'ZOE-SUP-05-06',
    supervisorName: 'Rania Al-Falasi',
    supervisorHandle: '@Rania',
    assistantManagerId: 'ZOE-AMGR-05-06',
    managerId: 'ZOE-MGR-05-06',
    directorId: 'ZOE-DIR-05',
    departmentCode: 'DEPT-05',
    handoffDepartments: ['DEPT-10', 'DEPT-11'],
  },
  RESIDENTIAL_LEASING_EJARI: {
    category: 'RESIDENTIAL_LEASING_EJARI',
    supervisorId: 'ZOE-SUP-05-07',
    supervisorName: 'Amina Al-Nuaimi',
    supervisorHandle: '@Amina',
    assistantManagerId: 'ZOE-AMGR-05-07',
    managerId: 'ZOE-MGR-05-07',
    directorId: 'ZOE-DIR-05',
    departmentCode: 'DEPT-05',
    handoffDepartments: ['DEPT-01', 'DEPT-11'],
  },
  HOLIDAY_HOMES_SHORT_TERM: {
    category: 'HOLIDAY_HOMES_SHORT_TERM',
    supervisorId: 'ZOE-SUP-05-08',
    supervisorName: 'Zara Al-Ketbi',
    supervisorHandle: '@Zara',
    assistantManagerId: 'ZOE-AMGR-05-08',
    managerId: 'ZOE-MGR-05-08',
    directorId: 'ZOE-DIR-05',
    departmentCode: 'DEPT-05',
    handoffDepartments: ['DEPT-01', 'DEPT-10'],
  },
  COMMERCIAL_LEASING: {
    category: 'COMMERCIAL_LEASING',
    supervisorId: 'ZOE-SUP-05-09',
    supervisorName: 'Huda Al-Mazrouei',
    supervisorHandle: '@Huda',
    assistantManagerId: 'ZOE-AMGR-05-09',
    managerId: 'ZOE-MGR-05-09',
    directorId: 'ZOE-DIR-05',
    departmentCode: 'DEPT-05',
    handoffDepartments: ['DEPT-10', 'DEPT-11'],
  },
};

/**
 * 1.2 Pure resolver returning a typed status result for any of the 9 deal pipeline categories.
 */
export function resolveDealPipelineSupervisor(category: DealPipelineCategory): {
  ok: boolean;
  status: 'RESOLVED' | 'NOT_FOUND';
  data?: PipelineSupervisorRoute;
  error?: string;
} {
  const route = DEAL_PIPELINE_SUPERVISOR_ROUTES[category];
  if (!route) {
    return {
      ok: false,
      status: 'NOT_FOUND',
      error: `Unknown pipeline category: ${String(category)}`,
    };
  }
  return { ok: true, status: 'RESOLVED', data: route };
}

export interface TmsHandoffTask {
  departmentCode: string;
  supervisorId: string;
  dealId: string;
  stage: DealStageId;
  title: string;
}

/**
 * 1.3 Generates cross-department TMS handoff tasks when a deal enters negotiation or closed_won.
 */
export function buildTmsHandoffTasksForStage(
  deal: PipelineDeal,
  toStage: DealStageId
): { ok: boolean; status: 'GENERATED' | 'SKIPPED'; tasks: readonly TmsHandoffTask[] } {
  if (!deal.pipelineCategory || (toStage !== 'negotiation' && toStage !== 'closed_won')) {
    return { ok: true, status: 'SKIPPED', tasks: [] };
  }
  const resolved = resolveDealPipelineSupervisor(deal.pipelineCategory);
  if (!resolved.ok || !resolved.data) {
    return { ok: false, status: 'SKIPPED', tasks: [] };
  }
  const route = resolved.data;
  const tasks: TmsHandoffTask[] = route.handoffDepartments.map(dept => ({
    departmentCode: dept,
    supervisorId: route.supervisorId,
    dealId: deal.id,
    stage: toStage,
    title: `[${route.supervisorHandle}] ${deal.title} — ${dept} ${toStage} handoff`,
  }));
  return { ok: true, status: 'GENERATED', tasks };
}

/**
 * 1.4 Resolves the next escalation actor in the DEPT-05 chain when a TMS handoff task breaches SLA.
 */
export function resolveTmsSlaEscalationTarget(
  category: DealPipelineCategory,
  breachLevel: 1 | 2 | 3
): { ok: boolean; status: 'ESCALATED' | 'NOT_FOUND'; targetId?: string; error?: string } {
  const resolved = resolveDealPipelineSupervisor(category);
  if (!resolved.ok || !resolved.data) {
    return { ok: false, status: 'NOT_FOUND', error: resolved.error };
  }
  const targetId =
    breachLevel === 1
      ? resolved.data.assistantManagerId
      : breachLevel === 2
        ? resolved.data.managerId
        : resolved.data.directorId;
  return { ok: true, status: 'ESCALATED', targetId };
}

const PIPELINE_CHECKLISTS: Readonly<Record<DealPipelineCategory, readonly string[]>> = {
  PRIMARY_OFF_PLAN_RESIDENTIAL: [
    'Developer EOI & Booking',
    'Oqood Registration',
    '4% DLD + Admin Fee',
    'Escrow Verification',
  ],
  PRIMARY_READY_RESIDENTIAL: [
    'Developer Ready Stock Check',
    'Snagging & Handover (DEPT-01)',
    'Title Deed Issuance',
  ],
  SECONDARY_READY_RESIDENTIAL: [
    'RERA Form A / B / F (MOU)',
    'Developer NOC & Liability Letter',
    'Trustee Office Transfer',
  ],
  PRIMARY_OFF_PLAN_COMMERCIAL: [
    'Commercial Allocation',
    'Corporate KYC (DEPT-11)',
    '5% VAT & Oqood Commercial',
  ],
  PRIMARY_READY_COMMERCIAL: [
    'Shell-and-Core / Fitted Handover',
    'DED / Freezone License Fit',
    '5% VAT Invoicing (DEPT-10)',
  ],
  SECONDARY_READY_COMMERCIAL: [
    'Commercial Form F MOU',
    'Existing Lease Novation',
    'Freezone / Developer NOC',
  ],
  RESIDENTIAL_LEASING_EJARI: [
    'Unified Tenancy Contract',
    'Ejari Registration',
    'PDC Cheque Schedule & DEWA',
  ],
  HOLIDAY_HOMES_SHORT_TERM: [
    'DET Holiday Home Permit',
    'Tourism Dirham Fee (DEPT-10)',
    'Guest Check-in & Housekeeping',
  ],
  COMMERCIAL_LEASING: [
    'Commercial Ejari / Freezone Lease',
    '5% VAT on Commercial Rent',
    'Fit-out Grace Period & Trade License',
  ],
};

/**
 * 1.5 Returns the statutory & operational checklist items for any of the 9 real estate pipelines.
 */
export function getPipelineChecklistForCategory(category: DealPipelineCategory): {
  ok: boolean;
  status: 'FOUND' | 'NOT_FOUND';
  items: readonly string[];
} {
  const items = PIPELINE_CHECKLISTS[category];
  if (!items) {
    return { ok: false, status: 'NOT_FOUND', items: [] };
  }
  return { ok: true, status: 'FOUND', items };
}
