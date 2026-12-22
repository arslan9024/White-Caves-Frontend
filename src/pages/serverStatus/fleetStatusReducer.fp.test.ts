// src/pages/serverStatus/fleetStatusReducer.fp.test.ts
import { describe, expect, it } from 'vitest';
import { fleetStatusReducer, INITIAL_FLEET_STATUS_STATE } from './fleetStatusReducer.fp';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';

const SIM_0: WhatsAppFleetAccount = {
  id: 'sim-0',
  phoneNumber: '+971505760056',
  role: 'PRIMARY_MASTER',
  status: 'DISCONNECTED',
  dailyCount: 0,
  dailyLimit: 50,
};

const SIM_1: WhatsAppFleetAccount = {
  id: 'sim-1',
  phoneNumber: '+971503869886',
  role: 'HUNTER',
  status: 'READY',
  dailyCount: 2,
  dailyLimit: 50,
};

describe('fleetStatusReducer', () => {
  it('hydrates accounts by id and preserves reference for unchanged sims on PATCH_SIM_STATUS', () => {
    const hydrated = fleetStatusReducer(INITIAL_FLEET_STATUS_STATE, {
      type: 'HYDRATE_FLEET',
      accounts: [SIM_0, SIM_1],
    });
    expect(hydrated.orderedIds).toEqual(['sim-0', 'sim-1']);

    const patched = fleetStatusReducer(hydrated, {
      type: 'PATCH_SIM_STATUS',
      id: 'sim-0',
      status: 'READY',
    });

    expect(patched.byId['sim-0']?.status).toBe('READY');
    // Unchanged SIM keeps exact object reference so React.memo skips re-render
    expect(patched.byId['sim-1']).toBe(hydrated.byId['sim-1']);
  });

  it('returns same state reference when status is unchanged', () => {
    const hydrated = fleetStatusReducer(INITIAL_FLEET_STATUS_STATE, {
      type: 'HYDRATE_FLEET',
      accounts: [SIM_0],
    });
    const same = fleetStatusReducer(hydrated, {
      type: 'PATCH_SIM_STATUS',
      id: 'sim-0',
      status: 'DISCONNECTED',
    });
    expect(same).toBe(hydrated);
  });
});
