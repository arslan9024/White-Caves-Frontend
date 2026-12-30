import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useWhatsAppPairingSocket } from './useWhatsAppPairingSocket';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';

type SocketHandler = (payload: Record<string, unknown>) => void;
const handlers = new Map<string, SocketHandler>();

vi.mock('socket.io-client', () => ({
  io: vi.fn(() => ({
    on: (event: string, cb: SocketHandler) => {
      handlers.set(event, cb);
    },
    off: vi.fn(),
    disconnect: vi.fn(),
  })),
}));

vi.mock('../../services/socketAuthSync', () => ({
  getActiveSocketAuthToken: vi.fn(() => 'mock-token'),
}));

const MOCK_ACCOUNT = {
  id: '971553633595',
  phone: '+971553633595',
  phoneDigits: '971553633595',
  status: 'DISCONNECTED',
} as unknown as WhatsAppFleetAccount;

describe('useWhatsAppPairingSocket', () => {
  beforeEach(() => {
    handlers.clear();
  });

  it('dispatches QR_RECEIVED -> SYNCING -> PAIRED on socket events', () => {
    const clearHandshakeTimeout = vi.fn();
    const dispatch = vi.fn();
    const setQrCountdown = vi.fn();
    const applyStageEvent = vi.fn();
    const onPaired = vi.fn();

    renderHook(() =>
      useWhatsAppPairingSocket({
        account: MOCK_ACCOUNT,
        clearHandshakeTimeout,
        dispatch,
        setQrCountdown,
        applyStageEvent,
        onPaired,
      })
    );

    const fleetPairing = handlers.get('whatsapp:fleet:pairing');
    const statusUpdate = handlers.get('whatsapp:fleet:status');
    expect(fleetPairing).toBeDefined();
    expect(statusUpdate).toBeDefined();

    fleetPairing?.({
      phoneDigits: '971553633595',
      status: 'QR_READY',
      qr: 'mock-socket-qr',
    });
    expect(dispatch).toHaveBeenCalledWith({ type: 'QR_RECEIVED', qr: 'mock-socket-qr' });

    statusUpdate?.({
      phoneDigits: '971553633595',
      status: 'AUTHENTICATED',
    });
    expect(dispatch).toHaveBeenCalledWith({ type: 'SYNCING' });
    expect(applyStageEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        phoneDigits: '971553633595',
        stage: 'AUTHENTICATED',
        message: 'Logging in on WhatsApp...',
      })
    );

    statusUpdate?.({
      phoneDigits: '971553633595',
      status: 'READY',
    });
    expect(dispatch).toHaveBeenCalledWith({ type: 'PAIRED' });
    expect(onPaired).toHaveBeenCalledTimes(1);
  });
});
