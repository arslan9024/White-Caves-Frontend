import type { DealPipelineCategory, PipelineSupervisorRoute } from './dealPipeline.types';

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
