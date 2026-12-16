/**
 * @file src/features/server-status/ontology/__tests__/ActorMobilityControls.test.tsx
 * @description Component tests for ActorMobilityControls (1-12-9-12-9 capacity filtering, PROMOTE/DEMOTE/TRANSFER triggers, cache invalidation).
 */

import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ActorMobilityControls } from '../ActorMobilityControls';

describe('ActorMobilityControls', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('disables Demote at SUPERVISOR (lowest rank) and enables Promote/Transfer', () => {
    render(<ActorMobilityControls employeeId="EMP-CLAIRE" currentRankTier="SUPERVISOR" />);

    expect(screen.getByRole('button', { name: /promote/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /demote/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /transfer/i })).toBeEnabled();
  });

  it('disables Promote when all target slots are at full capacity', () => {
    render(
      <ActorMobilityControls
        employeeId="EMP-CLAIRE"
        currentRankTier="SUPERVISOR"
        availableSlots={[
          { id: 'DIV-06-01', label: 'Full Division', tier: 'AMGR', occupancy: 12, capacity: 12 },
          {
            id: 'SEC-06-01-01',
            label: 'Open Section',
            tier: 'SUPERVISOR',
            occupancy: 2,
            capacity: 9,
          },
        ]}
      />
    );

    expect(screen.getByRole('button', { name: /promote/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /transfer/i })).toBeEnabled();
  });

  it('calls POST /api/aegis/ontology/actors/mobility on Promote and invokes onMobilitySuccess', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        actor: {
          employeeId: 'EMP-CLAIRE',
          rankTier: 'AMGR',
          stationedAtObjectId: 'DIV-06-01',
          workstationId: null,
          rbacRole: 'ROLE_ASSISTANT_MANAGER',
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const onMobilitySuccess = vi.fn();
    render(
      <ActorMobilityControls
        employeeId="EMP-CLAIRE"
        currentRankTier="SUPERVISOR"
        onMobilitySuccess={onMobilitySuccess}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /promote/i }));

    await waitFor(() => {
      expect(onMobilitySuccess).toHaveBeenCalledWith('EMP-CLAIRE', 'AMGR', 'DIV-06-01');
    });

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/aegis/ontology/actors/mobility',
      expect.objectContaining({ method: 'POST' })
    );
  });
});
