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
  it('purges ***0000 ghost rows and moves newly paired 971553633595 to index 0', () => {
    const rows: FleetSimRow[] = [
      {
        phoneDigits: '971500000000',
        phone: '***0000',
        status: 'DISCONNECTED',
        connectedAt: '2026-12-21T10:00:00.000Z',
      },
      {
        phoneDigits: '971501111111',
        phone: '***1111',
        status: 'READY',
        connectedAt: '2026-12-21T09:00:00.000Z',
      },
      {
        phoneDigits: '971553633595',
        phone: '***3595',
        status: 'READY',
        connectedAt: '2026-12-21T11:30:00.000Z',
        role: 'OUTREACH',
      },
    ];

    const sorted = selectSortedFleetRows(rows);
    expect(sorted).toHaveLength(2);
    expect(sorted[0].phoneDigits).toBe('971553633595');
    expect(sorted[1].phoneDigits).toBe('971501111111');

    const telemetry = computeFleetTelemetry(rows);
    expect(telemetry).toEqual({ connectedCount: 2, totalCount: 2 });
  });
});
