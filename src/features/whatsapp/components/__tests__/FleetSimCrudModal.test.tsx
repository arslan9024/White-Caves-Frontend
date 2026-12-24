import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FleetSimCrudModal } from '../FleetSimCrudModal';
import type { FleetSim } from '../../types/fleet.types';

const mockAuthFetch = vi.fn();
vi.mock('../../../../utils/authFetch', () => ({
  authFetch: (...args: unknown[]) => mockAuthFetch(...args),
}));

const sampleSim: FleetSim = {
  simId: 'sim-01-master',
  phoneNumber: '+971505760056',
  maskedPhone: '+97150***0056',
  role: 'MASTER',
  label: 'Linda Master',
  status: 'READY',
  healthScore: 95,
  deviceLinked: true,
  threeWayVerified: true,
  updatedAt: '2026-12-25T00:00:00Z',
};

describe('FleetSimCrudModal', () => {
  beforeEach(() => {
    mockAuthFetch.mockReset();
  });

  it('submits POST to create a new SIM and calls onSimUpserted', async () => {
    const created: FleetSim = {
      ...sampleSim,
      simId: 'sim-02-agent',
      role: 'AGENT',
      label: 'Agent 2',
    };
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ sim: created }),
    });

    const onSimUpserted = vi.fn();
    const onClose = vi.fn();

    render(
      <FleetSimCrudModal
        isOpen
        mode="create"
        simCount={1}
        onClose={onClose}
        onSimUpserted={onSimUpserted}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('+97150...'), {
      target: { value: '+971501234567' },
    });
    fireEvent.change(screen.getByPlaceholderText('e.g. Linda Master'), {
      target: { value: 'Agent 2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Register SIM' }));

    await waitFor(() => {
      expect(mockAuthFetch).toHaveBeenCalledWith(
        '/api/whatsapp/fleet/sims',
        expect.objectContaining({ method: 'POST' })
      );
      expect(onSimUpserted).toHaveBeenCalledWith(created);
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('submits PATCH when editing an existing SIM', async () => {
    const updated: FleetSim = { ...sampleSim, label: 'Linda Updated' };
    mockAuthFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ sim: updated }),
    });

    const onSimUpserted = vi.fn();
    const onClose = vi.fn();

    render(
      <FleetSimCrudModal
        isOpen
        mode="edit"
        initialSim={sampleSim}
        simCount={1}
        onClose={onClose}
        onSimUpserted={onSimUpserted}
      />
    );

    fireEvent.change(screen.getByDisplayValue('Linda Master'), {
      target: { value: 'Linda Updated' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(mockAuthFetch).toHaveBeenCalledWith(
        '/api/whatsapp/fleet/sims/sim-01-master',
        expect.objectContaining({ method: 'PATCH' })
      );
      expect(onSimUpserted).toHaveBeenCalledWith(updated);
      expect(onClose).toHaveBeenCalled();
    });
  });
});
