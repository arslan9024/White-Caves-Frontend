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
});
