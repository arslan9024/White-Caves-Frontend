import { describe, expect, it } from 'vitest';
import {
  hydrateFleetMap,
  patchFleetMap,
  selectFleetTelemetry,
  selectSortedFleetRows,
  type FleetSimEntity,
} from './fleetStore.fp';

const makeSim = (overrides: Partial<FleetSimEntity>): FleetSimEntity => ({
  id: '***0056',
  slotIndex: 1,
  label: 'SIM 0056',
  role: 'MASTER',
  phoneMasked: '***0056',
  phoneHash: '',
  status: 'DISCONNECTED',
  deviceLinked: false,
  dailySent: 0,
  dailyCap: 40,
  vaultShards: '1/1',
  connectedAt: null,
  lastHeartbeatAt: 1000,
  ...overrides,
});

describe('fleetStore.fp', () => {
  it('filters out ***0000 ghost rows and invalid payloads', () => {
    const map = hydrateFleetMap([
      makeSim({ id: '***0000', phoneMasked: '***0000' }),
      makeSim({
        id: '***0056',
        phoneMasked: '***0056',
        status: 'READY',
        deviceLinked: true,
        connectedAt: 2000,
      }),
    ]);

    expect(map.size).toBe(1);
    expect(map.has('***0000')).toBe(false);
    expect(selectFleetTelemetry(map)).toEqual({
      totalConfigured: 1,
      totalConnected: 1,
      totalDispatching: 1,
      activeCapacityPct: 100,
    });
  });

  it('promotes newly connected secondary SIMs to Row 1 (fresh-first) and pins PAIRING at top', () => {
    let map = hydrateFleetMap([
      makeSim({
        id: '***0056',
        slotIndex: 1,
        status: 'READY',
        deviceLinked: true,
        connectedAt: 1000,
      }),
      makeSim({
        id: '***9886',
        slotIndex: 2,
        phoneMasked: '***9886',
        status: 'NEEDS_PAIRING',
        connectedAt: null,
      }),
      makeSim({
        id: '***3595',
        slotIndex: 3,
        phoneMasked: '***3595',
        status: 'DISCONNECTED',
        connectedAt: null,
      }),
    ]);

    // Secondary SIM 9886 pairs and connects more recently than 0056
    map = patchFleetMap(map, [
      { id: '***9886', status: 'READY', deviceLinked: true, connectedAt: 5000 },
    ]);

    const sortedAfterConnect = selectSortedFleetRows(map);
    expect(sortedAfterConnect[0].id).toBe('***9886');
    expect(sortedAfterConnect[1].id).toBe('***0056');
    expect(sortedAfterConnect[2].id).toBe('***3595');

    // Pin PAIRING row at top
    map = patchFleetMap(map, [{ id: '***3595', status: 'PAIRING' }]);
    const sortedWithPairing = selectSortedFleetRows(map);
    expect(sortedWithPairing[0].id).toBe('***3595');
    expect(sortedWithPairing[1].id).toBe('***9886');
  });
});
