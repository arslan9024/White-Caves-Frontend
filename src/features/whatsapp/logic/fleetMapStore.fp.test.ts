import { describe, expect, it } from 'vitest';
import type { FleetSim } from '../types/fleet.types';
import { applyLiveStatusEventToMap, hydrateFleetMap, isValidFleetSim } from './fleetMapStore.fp';

describe('fleetMapStore.fp', () => {
  it('Given a ghost row with 00000 or missing phone, When isValidFleetSim runs, Then it rejects it', () => {
    expect(isValidFleetSim({ simId: 'sim-00000', phoneNumber: '+971500000000' })).toBe(false);
    expect(isValidFleetSim({ simId: 'sim-1' })).toBe(false);
    expect(isValidFleetSim({ simId: 'sim-1', phoneNumber: '+971501234567' })).toBe(true);
  });

  it('Given raw FleetSim rows with duplicates and a master sim, When hydrateFleetMap runs, Then it deduplicates and assigns MASTER role', () => {
    const sims: FleetSim[] = [
      {
        simId: 'sim-0',
        phoneNumber: '+971500000056',
        maskedPhone: '***0056',
        role: 'HUNTER',
        status: 'READY',
        label: 'Master',
        deviceLinked: true,
        threeWayVerified: true,
        updatedAt: '2026-12-22T00:00:00.000Z',
      },
      {
        simId: 'sim-dup',
        phoneNumber: '+971500000056',
        maskedPhone: '***0056',
        role: 'HUNTER',
        status: 'OFFLINE',
        label: 'Dup',
        deviceLinked: false,
        threeWayVerified: false,
        updatedAt: '2026-12-22T00:00:00.000Z',
      },
    ];

    const map = hydrateFleetMap(sims);
    expect(map.size).toBe(1);
    expect(map.get('sim-0')?.role).toBe('MASTER');
  });

  it('Given a hydrated FleetSimMap, When applyLiveStatusEventToMap receives a CONNECTED event, Then it normalizes status to READY', () => {
    const initial = hydrateFleetMap([
      {
        simId: 'sim-1',
        phoneNumber: '+971501234567',
        maskedPhone: '***4567',
        role: 'HUNTER',
        status: 'OFFLINE',
        label: 'Hunter 1',
        deviceLinked: false,
        threeWayVerified: false,
        updatedAt: '2026-12-22T00:00:00.000Z',
      },
    ]);

    const next = applyLiveStatusEventToMap(initial, {
      simId: 'sim-1',
      status: 'CONNECTED',
      deviceLinked: true,
    });

    expect(next.get('sim-1')?.status).toBe('READY');
    expect(next.get('sim-1')?.deviceLinked).toBe(true);
  });
});
