import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { SimPairingModal } from './SimPairingModal';
import { useSimPairing } from '../../features/whatsapp/useSimPairing';
import { executeApiFetch } from '../../hooks/api/apiFetchCore.fp';

vi.mock('../../features/whatsapp/useSimPairing', () => ({
  useSimPairing: vi.fn(),
}));

vi.mock('../../hooks/api/apiFetchCore.fp', () => ({
  executeApiFetch: vi.fn(),
}));

const mockedUseSimPairing = vi.mocked(useSimPairing);
const mockedExecuteApiFetch = vi.mocked(executeApiFetch);

describe('SimPairingModal', () => {
  beforeEach(() => {
    mockedUseSimPairing.mockReset();
    mockedExecuteApiFetch.mockResolvedValue({ status: 'DISCONNECTED', sessionExists: false });
  });

  it('renders PairingLoadingView and hides QR/code when phase is LOGGING_IN', async () => {
    mockedUseSimPairing.mockReturnValue({
      phase: 'LOGGING_IN',
      pairingCode: '1234-5678',
      qrCode: 'qr-data',
      remainingSeconds: 60,
      retryAfterSeconds: 0,
      isLoading: false,
      error: null,
      isUnderReview: false,
      isLinked: false,
      stage: 'SYNCING',
      stageMessage: 'Syncing WhatsApp chats...',
      progressPct: 80,
      requestPairingCode: vi.fn(),
      reset: vi.fn(),
    });

    render(<SimPairingModal phoneDigits="971505110636" phone="+971505110636" onClose={vi.fn()} />);

    const matches = await screen.findAllByText(/Syncing WhatsApp chats/i);
    expect(matches.length).toBeGreaterThan(0);
    expect(screen.queryByText('1234-5678')).toBeNull();
  });

  it('renders PairingReadyView when phase is READY', async () => {
    mockedUseSimPairing.mockReturnValue({
      phase: 'READY',
      pairingCode: null,
      qrCode: null,
      remainingSeconds: 0,
      retryAfterSeconds: 0,
      isLoading: false,
      error: null,
      isUnderReview: false,
      isLinked: true,
      stage: null,
      stageMessage: null,
      progressPct: 100,
      requestPairingCode: vi.fn(),
      reset: vi.fn(),
    });

    render(<SimPairingModal phoneDigits="971505110636" phone="+971505110636" onClose={vi.fn()} />);

    expect(await screen.findByText(/Connected|Ready|Paired/i)).toBeTruthy();
  });
});
