// src/pages/serverStatus/TuiWhatsAppPairingModal.test.tsx
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TuiWhatsAppPairingModal } from './TuiWhatsAppPairingModal';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';

const mockSetMode = vi.fn();
const mockSetActiveTab = vi.fn();
const mockRetry = vi.fn();
const mockHandleClose = vi.fn();

const mockHookState = {
  phase: 'CODE_READY' as string,
  mode: 'pair' as 'pair' | 'recover',
  setMode: mockSetMode,
  activeTab: 'code' as 'code' | 'qr',
  setActiveTab: mockSetActiveTab,
  code: '1234-5678',
  qrDataUrl: '',
  qrCountdown: 30,
  error: null as string | null,
  retryAfterSeconds: 0,
  maskedPhone: '***0056',
  retry: mockRetry,
  handleClose: mockHandleClose,
};

vi.mock('./useWhatsAppPairing', () => ({
  useWhatsAppPairing: () => mockHookState,
}));

const sampleAccount: WhatsAppFleetAccount = {
  id: 'session-sim-0',
  label: 'Primary Master SIM',
  phone: '+97150***0056',
  status: 'NEEDS_PAIRING',
  isMaster: true,
};

describe('TuiWhatsAppPairingModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHookState.phase = 'CODE_READY';
    mockHookState.mode = 'pair';
    mockHookState.activeTab = 'code';
    mockHookState.error = null;
  });

  it('renders ONBOARDING view and switches between 8-Digit Phone Code and QR Code tabs', () => {
    render(<TuiWhatsAppPairingModal account={sampleAccount} onClose={vi.fn()} />);

    expect(screen.getByText('Pair WhatsApp Account')).toBeInTheDocument();
    expect(screen.getByText('8-Digit Phone Code')).toBeInTheDocument();
    expect(screen.getByText('Live QR')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Live QR'));
    expect(mockSetActiveTab).toHaveBeenCalledWith('qr');
  });

  it('renders RECOVERY view for DISCONNECTED account and triggers Pair Again fallback action', () => {
    mockHookState.phase = 'ERROR';
    mockHookState.error = 'Session backup missing or corrupted';
    const disconnectedAccount: WhatsAppFleetAccount = {
      ...sampleAccount,
      status: 'DISCONNECTED',
    };

    render(<TuiWhatsAppPairingModal account={disconnectedAccount} onClose={vi.fn()} />);

    expect(screen.getByText('Recover WhatsApp Session')).toBeInTheDocument();
    expect(screen.getByText('Session backup missing or corrupted')).toBeInTheDocument();
    const pairAgainBtn = screen.getByRole('button', { name: /Force Unlink & Generate New Code/i });
    fireEvent.click(pairAgainBtn);
    expect(mockSetMode).toHaveBeenCalledWith('pair');
    expect(mockRetry).toHaveBeenCalled();
  });

  it('includes light and dark theme classes across modal container and tabs', () => {
    const { container } = render(
      <TuiWhatsAppPairingModal account={sampleAccount} onClose={vi.fn()} />
    );

    const modalCard = container.querySelector('.max-w-lg');
    expect(modalCard?.className).toContain('bg-white');
    expect(modalCard?.className).toContain('dark:bg-slate-900');

    const tabsContainer = screen.getByText('8-Digit Phone Code').closest('div');
    expect(tabsContainer?.className).toContain('bg-slate-100');
    expect(tabsContainer?.className).toContain('dark:bg-slate-800/70');
  });
});
