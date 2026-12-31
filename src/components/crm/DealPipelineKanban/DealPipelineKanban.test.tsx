import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DealPipelineKanban } from './DealPipelineKanban';
import { INITIAL_PIPELINE_DEALS } from './dealPipeline.data';

describe('DealPipelineKanban', () => {
  it('advances a deal optimistically and commits on success', async () => {
    const onPersistMove = vi.fn().mockResolvedValue(undefined);
    render(
      <DealPipelineKanban initialDeals={INITIAL_PIPELINE_DEALS} onPersistMove={onPersistMove} />
    );

    fireEvent.click(screen.getByTestId('deal-advance-deal-101'));

    await waitFor(() => {
      expect(onPersistMove).toHaveBeenCalledWith('deal-101', 'viewing');
    });

    const viewingStage = screen.getByTestId('kanban-stage-viewing');
    expect(viewingStage.textContent).toContain('Palm Jumeirah Signature Villa');
  });

  it('rolls back deal stage and shows error banner when persistence fails', async () => {
    const onPersistMove = vi.fn().mockRejectedValue(new Error('DLD sync failed'));
    render(
      <DealPipelineKanban initialDeals={INITIAL_PIPELINE_DEALS} onPersistMove={onPersistMove} />
    );

    fireEvent.click(screen.getByTestId('deal-advance-deal-101'));

    await waitFor(() => {
      expect(screen.getByTestId('pipeline-error-banner').textContent).toContain('DLD sync failed');
    });

    const qualifiedStage = screen.getByTestId('kanban-stage-qualified');
    expect(qualifiedStage.textContent).toContain('Palm Jumeirah Signature Villa');
  });

  it('filters deals by pipelineCategory when selecting a pipeline filter', () => {
    const taggedDeals = [
      { ...INITIAL_PIPELINE_DEALS[0], pipelineCategory: 'PRIMARY_OFF_PLAN_RESIDENTIAL' as const },
      { ...INITIAL_PIPELINE_DEALS[1], pipelineCategory: 'COMMERCIAL_LEASING' as const },
    ];
    render(<DealPipelineKanban initialDeals={taggedDeals} />);

    fireEvent.change(screen.getByTestId('pipeline-category-filter'), {
      target: { value: 'COMMERCIAL_LEASING' },
    });

    expect(screen.queryByTestId(`deal-card-${taggedDeals[0].id}`)).toBeNull();
    expect(screen.getByTestId(`deal-card-${taggedDeals[1].id}`)).toBeTruthy();
  });
});
