import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FleetVaultTelemetry, type FleetVaultSimItem } from './FleetVaultTelemetry';

vi.mock('socket.io-client', () => ({
  io: () => ({
    on: vi.fn(),
    off: vi.fn(),
    disconnect: vi.fn(),
    io: {
      on: vi.fn(),
      off: vi.fn(),
    },
  }),
}));

const MOCK_SIMS: readonly FleetVaultSimItem[] = [
  {
    phoneDigits: '971505760056',
    maskedPhone: '***0056',
    status: 'READY',
    healthScore: 98,
    probationMode: 'STANDARD',
    probationEndsAtIso: null,
    hasVaultBackup: true,
    sentToday: 5,
    dailyLimit: 40,
    pacingMode: 'STANDARD',
    consecutiveCleanSends: 15,
    recoveryThreshold: 15,
  },
  {
    phoneDigits: '971509996136',
    maskedPhone: '***6136',
    status: 'UNDER_REVIEW',
    healthScore: 42,
    probationMode: 'PROBATION_2X_STRICT',
    probationEndsAtIso: '2026-12-17T00:00:00.000Z',
    hasVaultBackup: false,
    sentToday: 0,
    dailyLimit: 0,
    pacingMode: 'UNDER_REVIEW',
    consecutiveCleanSends: 0,
    recoveryThreshold: 15,
    curfewActive: true,
  },
];

describe('FleetVaultTelemetry', () => {
  it('renders masked SIM phones and triggers snapshot/restore/promote callbacks', () => {
    const onSnapshotNow = vi.fn();
    const onRestoreVault = vi.fn();
    const onPromoteFromReview = vi.fn();

    render(
      <FleetVaultTelemetry
        sims={MOCK_SIMS}
        onSnapshotNow={onSnapshotNow}
        onRestoreVault={onRestoreVault}
        onPromoteFromReview={onPromoteFromReview}
      />
    );

    expect(screen.getByText('***0056')).toBeTruthy();
    expect(screen.getByText('***6136')).toBeTruthy();

    fireEvent.click(screen.getAllByText('Snapshot Now')[0]);
    expect(onSnapshotNow).toHaveBeenCalledWith('971505760056');

    fireEvent.click(screen.getAllByText('Restore Vault')[0]);
    expect(onRestoreVault).toHaveBeenCalledWith('971505760056');
  });
});
