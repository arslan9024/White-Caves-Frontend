import { DEAL_STAGE_ORDER } from './dealPipeline.constants';
import type {
  DealPipelineState,
  DealStageId,
  DealTransitionResult,
  PipelineDeal,
} from './dealPipeline.types';

export function createInitialPipelineState(deals: readonly PipelineDeal[]): DealPipelineState {
  return {
    deals,
    pendingTransitions: {},
    lastError: null,
  };
}

export function getAdjacentStage(
  current: DealStageId,
  direction: 'prev' | 'next'
): DealStageId | null {
  const idx = DEAL_STAGE_ORDER.indexOf(current);
  if (idx === -1) return null;
  const targetIdx = direction === 'next' ? idx + 1 : idx - 1;
  return DEAL_STAGE_ORDER[targetIdx] ?? null;
}

export function moveDealOptimistic(
  state: DealPipelineState,
  dealId: string,
  toStage: DealStageId,
  timestamp: string
): DealTransitionResult {
  const target = state.deals.find(d => d.id === dealId);
  if (!target) {
    return { ok: false, status: 'not_found', state, error: `Deal ${dealId} not found` };
  }
  if (target.stage === toStage) {
    return { ok: true, status: 'noop', state };
  }

  const nextDeals = state.deals.map(d =>
    d.id === dealId ? { ...d, stage: toStage, updatedAt: timestamp } : d
  );

  return {
    ok: true,
    status: 'moved',
    state: {
      deals: nextDeals,
      pendingTransitions: {
        ...state.pendingTransitions,
        [dealId]: { dealId, fromStage: target.stage, toStage },
      },
      lastError: null,
    },
  };
}

export function commitDealMove(state: DealPipelineState, dealId: string): DealTransitionResult {
  if (!(dealId in state.pendingTransitions)) {
    return { ok: true, status: 'noop', state };
  }
  const rest = { ...state.pendingTransitions };
  delete rest[dealId];

  return {
    ok: true,
    status: 'committed',
    state: {
      ...state,
      pendingTransitions: rest,
      lastError: null,
    },
  };
}

export function rollbackDealMove(
  state: DealPipelineState,
  dealId: string,
  errorMessage: string
): DealTransitionResult {
  const pending = state.pendingTransitions[dealId];
  if (!pending) {
    return { ok: false, status: 'not_found', state, error: errorMessage };
  }

  const rest = { ...state.pendingTransitions };
  delete rest[dealId];

  const restoredDeals = state.deals.map(d =>
    d.id === dealId ? { ...d, stage: pending.fromStage } : d
  );

  return {
    ok: false,
    status: 'rolled_back',
    error: errorMessage,
    state: {
      deals: restoredDeals,
      pendingTransitions: rest,
      lastError: errorMessage,
    },
  };
}

export function groupDealsByStage(
  deals: readonly PipelineDeal[]
): Record<DealStageId, PipelineDeal[]> {
  const grouped: Record<DealStageId, PipelineDeal[]> = {
    lead: [],
    qualified: [],
    viewing: [],
    negotiation: [],
    closed_won: [],
  };
  for (const deal of deals) {
    grouped[deal.stage].push(deal);
  }
  return grouped;
}
