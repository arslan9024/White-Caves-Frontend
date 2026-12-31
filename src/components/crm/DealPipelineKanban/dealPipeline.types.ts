export type DealStageId = 'lead' | 'qualified' | 'viewing' | 'negotiation' | 'closed_won';

export type DealPipelineCategory =
  | 'PRIMARY_OFF_PLAN_RESIDENTIAL'
  | 'PRIMARY_READY_RESIDENTIAL'
  | 'SECONDARY_READY_RESIDENTIAL'
  | 'PRIMARY_OFF_PLAN_COMMERCIAL'
  | 'PRIMARY_READY_COMMERCIAL'
  | 'SECONDARY_READY_COMMERCIAL'
  | 'RESIDENTIAL_LEASING_EJARI'
  | 'HOLIDAY_HOMES_SHORT_TERM'
  | 'COMMERCIAL_LEASING';

export interface PipelineSupervisorRoute {
  category: DealPipelineCategory;
  supervisorId: string;
  supervisorName: string;
  supervisorHandle: string;
  assistantManagerId: string;
  managerId: string;
  directorId: 'ZOE-DIR-05';
  departmentCode: 'DEPT-05';
  handoffDepartments: readonly string[];
}

export interface DealStageConfig {
  id: DealStageId;
  label: string;
  accentClass: string;
}

export interface PipelineDeal {
  id: string;
  title: string;
  clientName: string;
  propertyTitle: string;
  valueAed: number;
  stage: DealStageId;
  agentName: string;
  pipelineCategory?: DealPipelineCategory;
  updatedAt: string;
}

export interface PendingDealTransition {
  dealId: string;
  fromStage: DealStageId;
  toStage: DealStageId;
}

export interface DealPipelineState {
  deals: readonly PipelineDeal[];
  pendingTransitions: Readonly<Record<string, PendingDealTransition>>;
  lastError: string | null;
}

export interface DealTransitionResult {
  ok: boolean;
  status: 'moved' | 'committed' | 'rolled_back' | 'noop' | 'not_found';
  state: DealPipelineState;
  error?: string;
}
