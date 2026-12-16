import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { PrimaryMasterAccountCard } from './PrimaryMasterAccountCard';

describe('PrimaryMasterAccountCard', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('renders sequential pairing queue (Master first), countdown, and vault/failover telemetry badges', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          sims: [
            {
              simId: '***2222',
              role: 'HUNTER',
              status: 'AUTH_EXPIRED',
              pairingCode: '87654321',
              failoverActive: true,
            },
            {
              simId: '***1111',
              role: 'MASTER',
              isPrimary: true,
              status: 'NEEDS_PAIRING',
              pairingCode: '12345678',
              snapshotIntegrity: 'ROLLED_BACK',
              lastRollbackFrom: 'snap-2000',
            },
          ],
        },
      }),
    });

    render(<PrimaryMasterAccountCard />);

    await waitFor(() => {
      expect(screen.getByTestId('inline-pairing-drawer')).toBeInTheDocument();
    });

    expect(screen.getByText(/Pairing 1 of 2 \(/)).toBeInTheDocument();
    expect(screen.getByText('12345678')).toBeInTheDocument();
    expect(screen.getByTestId('pairing-countdown')).toBeInTheDocument();
    expect(screen.getByTestId('snapshot-integrity-badge')).toHaveTextContent(
      'Snapshot: ROLLED_BACK'
    );
    expect(screen.getByTestId('failover-active-badge')).toHaveTextContent(
      'Failover Routing Active'
    );
    expect(screen.getByTestId('vault-rollback-badge')).toHaveTextContent(
      'Vault rollback on ***1111'
    );
  });
});
