import { describe, expect, it } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { mapFaultToPresentation } from '../faultPresentation.fp';
import {
  useFleetFaultStream,
  type FleetFaultRecord,
  type FleetSocketLike,
} from '../useFleetFaultStream';

describe('WhatsApp Fleet Fault Diagnostics (Frontend)', () => {
  it('maps all 4 fault codes to presentation models', () => {
    expect(mapFaultToPresentation('SESSION_INVALIDATED').requiresRelink).toBe(true);
    expect(mapFaultToPresentation('BROWSER_CRASH').ctaLabel).toBe('Force Relaunch');
    expect(mapFaultToPresentation('STALE_HEARTBEAT').ctaLabel).toBe('Clear Lock & Probe');
    expect(mapFaultToPresentation('LOCK_CONFLICT').ctaLabel).toBe('Clear Lock & Probe');
  });

  it('tracks live whatsapp:fleet:fault and clears on whatsapp:fleet:recovered', () => {
    const listeners = new Map<string, Set<(payload: FleetFaultRecord) => void>>();
    const mockSocket: FleetSocketLike = {
      on: (event, cb) => {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event)!.add(cb);
      },
      off: (event, cb) => {
        listeners.get(event)?.delete(cb);
      },
    };

    const { result } = renderHook(() => useFleetFaultStream(mockSocket));

    act(() => {
      for (const cb of listeners.get('whatsapp:fleet:fault') ?? []) {
        cb({
          phoneDigits: '971501234567',
          faultCode: 'BROWSER_CRASH',
          maskedPhone: '***4567',
          timestamp: new Date().toISOString(),
        });
      }
    });

    expect(result.current.faultsBySim.get('971501234567')?.faultCode).toBe('BROWSER_CRASH');

    act(() => {
      for (const cb of listeners.get('whatsapp:fleet:recovered') ?? []) {
        cb({
          phoneDigits: '971501234567',
          faultCode: 'BROWSER_CRASH',
          timestamp: new Date().toISOString(),
        });
      }
    });

    expect(result.current.faultsBySim.has('971501234567')).toBe(false);
  });
});
