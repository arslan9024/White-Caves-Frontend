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

  it('switches between Pair Device and Recover Session tabs and renders expected controls', () => {
    render(<TuiWhatsAppPairingModal account={sampleAccount} onClose={vi.fn()} />);

    expect(screen.getByText('Pair Device')).toBeInTheDocument();
    expect(screen.getByText('Recover Session')).toBeInTheDocument();
    expect(screen.getByText('8-Digit Phone Code')).toBeInTheDocument();
    expect(screen.getByText('Live QR')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Recover Session'));
    expect(mockSetMode).toHaveBeenCalledWith('recover');

    fireEvent.click(screen.getByText('Pair Device'));
    expect(mockSetMode).toHaveBeenCalledWith('pair');
  });

  it('renders fail-fast recovery error state and triggers Pair Again fallback action', () => {
    mockHookState.mode = 'recover';
    mockHookState.phase = 'ERROR';
    mockHookState.error = 'Session backup missing or corrupted';

    render(<TuiWhatsAppPairingModal account={sampleAccount} onClose={vi.fn()} />);

    expect(screen.getByText('Session backup missing or corrupted')).toBeInTheDocument();
    const pairAgainBtn = screen.getByRole('button', { name: /Pair Again/i });
    fireEvent.click(pairAgainBtn);
    expect(mockSetMode).toHaveBeenCalledWith('pair');
  });

  it('includes light and dark theme classes across modal container, tabs, and content surface', () => {
    const { container } = render(
      <TuiWhatsAppPairingModal account={sampleAccount} onClose={vi.fn()} />
    );

    const modalCard = container.querySelector('.max-w-md');
    expect(modalCard?.className).toContain('bg-white');
    expect(modalCard?.className).toContain('dark:bg-slate-900');

    const tabsContainer = screen.getByText('Pair Device').closest('div');
    expect(tabsContainer?.className).toContain('bg-slate-100');
    expect(tabsContainer?.className).toContain('dark:bg-slate-800/70');

    const contentSurface = container.querySelector('.min-h-\\[220px\\]');
    expect(contentSurface?.className).toContain('bg-slate-50');
    expect(contentSurface?.className).toContain('dark:bg-slate-950/60');
  });
});
