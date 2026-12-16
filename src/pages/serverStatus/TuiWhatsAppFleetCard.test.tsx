import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TuiWhatsAppFleetCard } from './TuiWhatsAppFleetCard';

const mockUseTuiWhatsAppFleet = vi.fn();
const mockUseFleetTelemetrySocket = vi.fn();

vi.mock('./useWhatsAppFleet', () => ({
  useWhatsAppFleet: () => mockUseTuiWhatsAppFleet(),
}));

vi.mock('./useFleetTelemetrySocket', () => ({
  useFleetTelemetrySocket: () => mockUseFleetTelemetrySocket(),
}));

vi.mock('../../hooks/useLanguage', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }),
}));

const baseHookState = {
  allAccounts: [],
  filteredAccounts: [],
  liveFleetSnapshot: null,
  isPollingFleet: false,
  lastPollAt: null,
  pollFleet: vi.fn(),
  saveHunter: vi.fn(),
  deleteHunter: vi.fn(),
  probeQr: vi.fn(),
  qrDataUrl: null,
  qrSimLabel: null,
  qrError: null,
  closeQr: vi.fn(),
};

const baseProps = {
  simEntries: [],
  fleet: null,
  fleetFilter: 'ALL' as const,
  onFleetFilterChange: vi.fn(),
  onOpenConnect: vi.fn(),
  onReconnect: vi.fn(),
  onDisconnect: vi.fn(),
  reconnectingSimId: null,
  disconnectingSimId: null,
};

describe('TuiWhatsAppFleetCard curfew pill', () => {
  it('renders CURFEW ACTIVE pill when any sim has curfewActive=true', () => {
    mockUseTuiWhatsAppFleet.mockReturnValue(baseHookState);
    mockUseFleetTelemetrySocket.mockReturnValue({
      snapshot: {
        sims: [
          {
            simId: '971501234567',
            curfewActive: true,
            vault: { generationCount: 1, checksumValid: true },
          },
        ],
      },
      recoveryEvents: [],
    });
    render(<TuiWhatsAppFleetCard {...baseProps} />);
    expect(screen.getByText('CURFEW ACTIVE (09:30–19:30 GST)')).toBeTruthy();
  });

  it('renders WINDOW OPEN pill when no sim has curfewActive=true', () => {
    mockUseTuiWhatsAppFleet.mockReturnValue(baseHookState);
    mockUseFleetTelemetrySocket.mockReturnValue({
      snapshot: {
        sims: [
          {
            simId: '971501234567',
            curfewActive: false,
            vault: { generationCount: 1, checksumValid: true },
          },
        ],
      },
      recoveryEvents: [],
    });
    render(<TuiWhatsAppFleetCard {...baseProps} />);
    expect(screen.getByText('WINDOW OPEN (09:30–19:30 GST)')).toBeTruthy();
  });
});
