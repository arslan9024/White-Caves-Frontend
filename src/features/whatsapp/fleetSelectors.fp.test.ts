// ============================================================================
// FILE: src/features/whatsapp/fleetSelectors.fp.test.ts
// AEGIS V6.0 | Unit Tests for Fleet Ghost Filtering & Fresh-First Sorting
// ============================================================================
import { describe, it, expect } from 'vitest';
import {
  computeFleetTelemetry,
  selectSortedFleetRows,
  type FleetSimRow,
} from './fleetSelectors.fp';

describe('fleetSelectors.fp', () => {
  it('purges ***0000 ghost rows and moves newly paired sim-5 to index 0', () => {
    const rows: FleetSimRow[] = [
      {
        simId: 'sim-4',
        phone: '***0000',
        status: 'DISCONNECTED',
        connectedAt: '2026-12-21T10:00:00.000Z',
      },
      {
        simId: 'sim-1',
        phone: '***1111',
        status: 'READY',
        connectedAt: '2026-12-21T09:00:00.000Z',
      },
      {
        simId: 'sim-5',
        phone: '***3595',
        status: 'READY',
        connectedAt: '2026-12-21T11:30:00.000Z',
        role: 'OUTREACH',
      },
    ];

    const sorted = selectSortedFleetRows(rows);
    expect(sorted).toHaveLength(2);
    expect(sorted[0].simId).toBe('sim-5');
    expect(sorted[1].simId).toBe('sim-1');

    const telemetry = computeFleetTelemetry(rows);
    expect(telemetry).toEqual({ connectedCount: 2, totalCount: 2 });
  });
});
