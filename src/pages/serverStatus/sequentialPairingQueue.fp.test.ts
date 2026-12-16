import { describe, expect, it } from 'vitest';
import {
  buildSequentialPairingQueue,
  computePairingCooldown,
  formatPairingCountdown,
  type PairingQueueSim,
} from './sequentialPairingQueue.fp';

describe('sequentialPairingQueue.fp', () => {
  it('pins Master SIM first and filters only NEEDS_PAIRING / AUTH_EXPIRED SIMs', () => {
    const sims: PairingQueueSim[] = [
      { simId: '***1111', status: 'READY' },
      { simId: '***2222', status: 'NEEDS_PAIRING', role: 'HUNTER' },
      { simId: '***3333', status: 'AUTH_EXPIRED', role: 'MASTER', isPrimary: true },
      { simId: '***4444', status: 'AUTH_EXPIRED', role: 'HUNTER' },
    ];

    const queue = buildSequentialPairingQueue(sims);
    expect(queue.map(s => s.simId)).toEqual(['***3333', '***2222', '***4444']);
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
