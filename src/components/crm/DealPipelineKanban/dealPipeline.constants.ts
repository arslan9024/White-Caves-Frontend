import type { DealStageConfig, DealStageId } from './dealPipeline.types';

export const DEAL_PIPELINE_STAGES: readonly DealStageConfig[] = [
  { id: 'lead', label: 'New Lead', accentClass: 'border-slate-300 bg-slate-50' },
  { id: 'qualified', label: 'Qualified', accentClass: 'border-sky-300 bg-sky-50' },
  { id: 'viewing', label: 'Viewing', accentClass: 'border-amber-300 bg-amber-50' },
  { id: 'negotiation', label: 'Negotiation', accentClass: 'border-purple-300 bg-purple-50' },
  { id: 'closed_won', label: 'Closed Won', accentClass: 'border-emerald-300 bg-emerald-50' },
] as const;

export const DEAL_STAGE_ORDER: readonly DealStageId[] = DEAL_PIPELINE_STAGES.map(stage => stage.id);

export const DEAL_PIPELINE_COPY = {
  title: 'Deal Pipeline Kanban',
  subtitle: 'Optimistic stage transitions with automatic rollback on sync failure',
  moveForwardLabel: 'Advance',
  moveBackLabel: 'Back',
  syncingLabel: 'Syncing...',
  emptyStageLabel: 'No deals in this stage',
  currencyCode: 'AED',
} as const;
