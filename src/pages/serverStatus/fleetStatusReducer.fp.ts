// src/pages/serverStatus/fleetStatusReducer.fp.ts (< 350 lines | AEG-042)
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';

export interface FleetStatusState {
  readonly byId: Readonly<Record<string, WhatsAppFleetAccount>>;
  readonly orderedIds: readonly string[];
}

export type FleetStatusAction =
  | { readonly type: 'HYDRATE_FLEET'; readonly accounts: readonly WhatsAppFleetAccount[] }
  | {
      readonly type: 'PATCH_SIM_STATUS';
      readonly id: string;
      readonly status: WhatsAppFleetAccount['status'];
    };

export const INITIAL_FLEET_STATUS_STATE: FleetStatusState = {
  byId: {},
  orderedIds: [],
};

export function fleetStatusReducer(
  state: FleetStatusState,
  action: FleetStatusAction
): FleetStatusState {
  switch (action.type) {
    case 'HYDRATE_FLEET': {
      const nextById: Record<string, WhatsAppFleetAccount> = {};
      const nextIds: string[] = [];
      for (const acc of action.accounts) {
        nextById[acc.id] = acc;
        nextIds.push(acc.id);
      }
      return { byId: nextById, orderedIds: nextIds };
    }
    case 'PATCH_SIM_STATUS': {
      const existing = state.byId[action.id];
      if (!existing || existing.status === action.status) {
        return state;
      }
      return {
        ...state,
        byId: {
          ...state.byId,
          [action.id]: { ...existing, status: action.status },
        },
      };
    }
    default:
      return state;
  }
}
