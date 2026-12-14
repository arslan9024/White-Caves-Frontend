// src/components/maintenance/maintenance.store.ts (< 350 lines | AEG-042)
import type { MaintenanceTicketSla } from './MaintenanceSlaPanel';

export interface MaintenanceStoreState {
  readonly tickets: readonly MaintenanceTicketSla[];
  readonly lastSyncedIso: string | null;
}

export const initialMaintenanceState: MaintenanceStoreState = Object.freeze({
  tickets: [],
  lastSyncedIso: null,
});

export function setMaintenanceTickets(
  state: MaintenanceStoreState,
  tickets: readonly MaintenanceTicketSla[],
  syncedIso: string
): MaintenanceStoreState {
  return Object.freeze({
    ...state,
    tickets: Object.freeze([...tickets]),
    lastSyncedIso: syncedIso,
  });
}
