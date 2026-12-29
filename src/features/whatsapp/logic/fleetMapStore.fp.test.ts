import { describe, expect, it } from 'vitest';
import type { FleetSim } from '../types/fleet.types';
import {
  applyLiveStatusEventToMap,
  hydrateFleetMap,
  isValidFleetSim,
  resolveSimSlotIndex,
  selectFilteredSortedSims,
  toFleetTelemetryEntityMap,
} from './fleetMapStore.fp';

describe('fleetMapStore.fp', () => {
  it('Given a ghost row with 00000 or missing phone, When isValidFleetSim runs, Then it rejects it', () => {
    expect(isValidFleetSim({ phoneDigits: '971500000000', phoneNumber: '+971500000000' })).toBe(
      false
    );
    expect(isValidFleetSim({ phoneDigits: '971501234567' })).toBe(false);
    expect(isValidFleetSim({ phoneDigits: '971501234567', phoneNumber: '+971501234567' })).toBe(
      true
    );
  });

  it('Given raw FleetSim rows with duplicates and a master sim, When hydrateFleetMap runs, Then it deduplicates and assigns MASTER role', () => {
    const sims: FleetSim[] = [
      {
        phoneDigits: '971505760056',
        phoneNumber: '+971505760056',
        maskedPhone: '***0056',
        role: 'HUNTER',
        status: 'READY',
        label: 'Master',
        deviceLinked: true,
        threeWayVerified: true,
        updatedAt: '2026-12-22T00:00:00.000Z',
      },
      {
        phoneDigits: '971505760056',
        phoneNumber: '+971505760056',
        maskedPhone: '***0056',
        role: 'HUNTER',
        status: 'DISCONNECTED',
        label: 'Dup',
        deviceLinked: false,
        threeWayVerified: false,
        updatedAt: '2026-12-22T00:00:00.000Z',
      },
    ];

    const map = hydrateFleetMap(sims);
    expect(map.size).toBe(1);
    expect(map.get('971505760056')?.role).toBe('MASTER');
  });

  it('does not misclassify a secondary SIM sharing Master last-4 digits (971501110056) as MASTER', () => {
    const map = hydrateFleetMap([
      {
        phoneDigits: '971501110056',
        phoneNumber: '+971501110056',
        maskedPhone: '***0056',
        role: 'HUNTER',
        status: 'READY',
        label: 'Secondary 0056',
        deviceLinked: true,
        threeWayVerified: false,
        updatedAt: '2026-12-22T00:00:00.000Z',
      },
    ]);

    expect(map.size).toBe(1);
    expect(map.get('971501110056')?.role).toBe('HUNTER');
  });

  it('Given a hydrated FleetSimMap, When applyLiveStatusEventToMap receives a CONNECTED event, Then it normalizes status to READY', () => {
    const initial = hydrateFleetMap([
      {
        phoneDigits: '971501234567',
        phoneNumber: '+971501234567',
        maskedPhone: '***4567',
        role: 'HUNTER',
        status: 'DISCONNECTED',
        label: 'Hunter 1',
        deviceLinked: false,
        threeWayVerified: false,
        updatedAt: '2026-12-22T00:00:00.000Z',
      },
    ]);

    const next = applyLiveStatusEventToMap(initial, {
      phoneDigits: '971501234567',
      status: 'CONNECTED',
      deviceLinked: true,
    });

    expect(next.get('971501234567')?.status).toBe('READY');
    expect(next.get('971501234567')?.deviceLinked).toBe(true);
  });

  it('sorts by Role Priority -> phoneDigits and resolves positional slot index via findIndex', () => {
    const map = hydrateFleetMap([
      {
        phoneDigits: '971589969886',
        phoneNumber: '+971589969886',
        maskedPhone: '***9886',
        role: 'HUNTER',
        status: 'READY',
        label: 'Linda',
        deviceLinked: true,
        threeWayVerified: true,
        updatedAt: '2026-12-22T00:00:00.000Z',
      },
      {
        phoneDigits: '971505760056',
        phoneNumber: '+971505760056',
        maskedPhone: '***0056',
        role: 'MASTER',
        status: 'READY',
        label: 'Master',
        deviceLinked: true,
        threeWayVerified: true,
        updatedAt: '2026-12-22T00:00:00.000Z',
      },
    ]);

    const sorted = selectFilteredSortedSims(map, 'ALL', '');
    expect(sorted.map(s => s.phoneDigits)).toEqual(['971505760056', '971589969886']);
    expect(resolveSimSlotIndex(sorted, '971505760056')).toBe(0);
    expect(resolveSimSlotIndex(sorted, '971589969886')).toBe(1);
    expect(resolveSimSlotIndex(sorted, '971500000000')).toBe(-1);
  });
  it('Given a fleet Map, When toFleetTelemetryEntityMap runs, Then slotIndex follows findIndex(phoneDigits) order', () => {
    const map = hydrateFleetMap([
      { phoneDigits: '971505760056', phoneNumber: '+971505760056', status: 'READY' } as FleetSim,
      {
        phoneDigits: '971505110636',
        phoneNumber: '+971505110636',
        status: 'DISCONNECTED',
      } as FleetSim,
    ]);
    const entities = toFleetTelemetryEntityMap(map, 1000);
    const ids = Array.from(map.keys());
    expect(entities.get(ids[0])?.slotIndex).toBe(0);
    expect(entities.get(ids[1])?.slotIndex).toBe(1);
    expect(entities.get(ids[1])?.lastHeartbeatAt).toBe(1000);
  });
});
