import { describe, expect, it } from 'vitest';
import {
  buildSequentialPairingQueue,
  computePairingCooldown,
  formatPairingCountdown,
  resolvePairingSlotIndex,
  type PairingQueueSim,
} from './sequentialPairingQueue.fp';

describe('sequentialPairingQueue.fp', () => {
  it('pins Master SIM first, orders via findIndex(phoneDigits), and filters only NEEDS_PAIRING / AUTH_EXPIRED', () => {
    const sims: PairingQueueSim[] = [
      { phoneDigits: '971501111111', status: 'READY' },
      { phoneDigits: '971502222222', status: 'NEEDS_PAIRING', role: 'HUNTER' },
      { phoneDigits: '971505760056', status: 'AUTH_EXPIRED', role: 'MASTER', isPrimary: true },
      { phoneDigits: '971504444444', status: 'AUTH_EXPIRED', role: 'HUNTER' },
    ];

    const queue = buildSequentialPairingQueue(sims);
    expect(queue.map(s => s.phoneDigits)).toEqual(['971505760056', '971502222222', '971504444444']);
    expect(resolvePairingSlotIndex(queue, '971505760056')).toBe(0);
    expect(resolvePairingSlotIndex(queue, '971504444444')).toBe(2);
  });

  it('formats pairing countdown and enforces cooldown protection', () => {
    expect(formatPairingCountdown(65)).toBe('01:05');
    expect(formatPairingCountdown(0)).toBe('00:00');

    const active = computePairingCooldown(10_000, 15_000, 15_000);
    expect(active).toEqual({ active: true, remainingSec: 10 });

    const expired = computePairingCooldown(10_000, 25_000, 15_000);
    expect(expired).toEqual({ active: false, remainingSec: 0 });
  });
});
