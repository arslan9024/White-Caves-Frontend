// src/pages/serverStatus/fleetStatusReducer.fp.test.ts
import { describe, expect, it } from 'vitest';
import { fleetStatusReducer, INITIAL_FLEET_STATUS_STATE } from './fleetStatusReducer.fp';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';

const MASTER_ACCOUNT: WhatsAppFleetAccount = {
  id: '971505760056',
  label: 'Primary Master',
  phone: '+971505760056',
  role: 'PRIMARY_MASTER',
  status: 'OFFLINE',
};

const HUNTER_ACCOUNT: WhatsAppFleetAccount = {
  id: '971503869886',
  label: 'Hunter Account',
  phone: '+971503869886',
  role: 'HUNTER',
  status: 'ONLINE',
};

describe('fleetStatusReducer', () => {
  it('hydrates accounts by id and preserves reference for unchanged sims on PATCH_SIM_STATUS', () => {
    const hydrated = fleetStatusReducer(INITIAL_FLEET_STATUS_STATE, {
      type: 'HYDRATE_FLEET',
      accounts: [MASTER_ACCOUNT, HUNTER_ACCOUNT],
    });
    expect(hydrated.orderedIds).toEqual(['971505760056', '971503869886']);

    const patched = fleetStatusReducer(hydrated, {
      type: 'PATCH_SIM_STATUS',
      id: '971505760056',
      status: 'ONLINE',
    });

    expect(patched.byId['971505760056']?.status).toBe('ONLINE');
    // Unchanged SIM keeps exact object reference so React.memo skips re-render
    expect(patched.byId['971503869886']).toBe(hydrated.byId['971503869886']);
  });

  it('returns same state reference when status is unchanged', () => {
    const hydrated = fleetStatusReducer(INITIAL_FLEET_STATUS_STATE, {
      type: 'HYDRATE_FLEET',
      accounts: [MASTER_ACCOUNT],
    });
    const same = fleetStatusReducer(hydrated, {
      type: 'PATCH_SIM_STATUS',
      id: '971505760056',
      status: 'OFFLINE',
    });
    expect(same).toBe(hydrated);
  });
});
