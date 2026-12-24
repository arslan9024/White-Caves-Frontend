export type DealStageId = 'lead' | 'qualified' | 'viewing' | 'negotiation' | 'closed_won';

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
