import { describe, it, expect } from 'vitest';
import {
  commitDealMove,
  createInitialPipelineState,
  getAdjacentStage,
  groupDealsByStage,
  moveDealOptimistic,
  rollbackDealMove,
} from './dealPipeline.fp';
import { INITIAL_PIPELINE_DEALS } from './dealPipeline.data';

describe('dealPipeline.fp', () => {
  it('moves a deal optimistically and records pending transition', () => {
    const initial = createInitialPipelineState(INITIAL_PIPELINE_DEALS);
    const result = moveDealOptimistic(initial, 'deal-101', 'viewing', '2026-12-24T13:00:00Z');

    expect(result.ok).toBe(true);
    expect(result.status).toBe('moved');
    expect(result.state.deals.find(d => d.id === 'deal-101')?.stage).toBe('viewing');
    expect(result.state.pendingTransitions['deal-101']).toEqual({
      dealId: 'deal-101',
      fromStage: 'qualified',
      toStage: 'viewing',
    });
  });

  it('commits a pending deal move and clears pending state', () => {
    const initial = createInitialPipelineState(INITIAL_PIPELINE_DEALS);
    const moved = moveDealOptimistic(initial, 'deal-101', 'viewing', '2026-12-24T13:00:00Z');
    const committed = commitDealMove(moved.state, 'deal-101');

    expect(committed.ok).toBe(true);
    expect(committed.status).toBe('committed');
    expect(committed.state.pendingTransitions['deal-101']).toBeUndefined();
    expect(committed.state.deals.find(d => d.id === 'deal-101')?.stage).toBe('viewing');
  });

  it('rolls back a pending deal move on error and restores original stage', () => {
    const initial = createInitialPipelineState(INITIAL_PIPELINE_DEALS);
    const moved = moveDealOptimistic(initial, 'deal-101', 'viewing', '2026-12-24T13:00:00Z');
    const rolledBack = rollbackDealMove(moved.state, 'deal-101', 'Network timeout');

    expect(rolledBack.ok).toBe(false);
    expect(rolledBack.status).toBe('rolled_back');
    expect(rolledBack.state.deals.find(d => d.id === 'deal-101')?.stage).toBe('qualified');
    expect(rolledBack.state.pendingTransitions['deal-101']).toBeUndefined();
    expect(rolledBack.state.lastError).toBe('Network timeout');
  });

  it('computes adjacent stages and groups deals by stage', () => {
    expect(getAdjacentStage('lead', 'prev')).toBeNull();
    expect(getAdjacentStage('lead', 'next')).toBe('qualified');
    expect(getAdjacentStage('closed_won', 'next')).toBeNull();

    const grouped = groupDealsByStage(INITIAL_PIPELINE_DEALS);
    expect(grouped.qualified).toHaveLength(1);
    expect(grouped.viewing).toHaveLength(1);
    expect(grouped.negotiation).toHaveLength(1);
  });
});
