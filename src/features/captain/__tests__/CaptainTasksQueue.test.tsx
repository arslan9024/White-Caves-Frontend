import React from 'react';
import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../../__tests__/utils/test-helpers';
import { CaptainTasksQueue } from '../CaptainTasksQueue';

describe('CaptainTasksQueue', () => {
  it('renders empty state when there are no tasks', () => {
    renderWithProviders(<CaptainTasksQueue tasks={[]} />);
    expect(screen.getByText(/No pending DH2 verification tasks/i)).toBeInTheDocument();
  });

  it('renders assigned DH2 tasks with status badge', () => {
    renderWithProviders(
      <CaptainTasksQueue
        tasks={[
          {
            id: 't1',
            name: 'Vardon Villa 104',
            status: 'ICE_COLD',
            community: 'DAMAC_HILLS_2',
            dealType: 'lease',
            updatedAt: new Date().toISOString(),
          },
        ]}
      />
    );
    expect(screen.getByText('Vardon Villa 104')).toBeInTheDocument();
    expect(screen.getByText('ICE_COLD')).toBeInTheDocument();
  });
});
