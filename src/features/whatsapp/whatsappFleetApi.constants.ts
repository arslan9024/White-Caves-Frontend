export const WHATSAPP_FLEET_API_ROUTES = {
  HEALTH: '/api/whatsapp/fleet/health',
  SIMS: '/api/whatsapp/fleet/sims',
  sim: (simId: string) => `/api/whatsapp/fleet/sims/${encodeURIComponent(simId)}`,
  simRecover: (simId: string) => `/api/whatsapp/fleet/sims/${encodeURIComponent(simId)}/recover`,
  simReconcile: (simId: string) =>
    `/api/whatsapp/fleet/sims/${encodeURIComponent(simId)}/reconcile`,
  simPairingStatus: (simId: string) =>
    `/api/whatsapp/fleet/sims/${encodeURIComponent(simId)}/pairing-status`,
  simPairingAbort: (simId: string) =>
    `/api/whatsapp/fleet/sims/${encodeURIComponent(simId)}/pairing/abort`,
  fleetPair: (simIdOrEncoded: string, alreadyEncoded = false) =>
    `/api/whatsapp/fleet/${alreadyEncoded ? simIdOrEncoded : encodeURIComponent(simIdOrEncoded)}/pair`,
  fleetReconnect: (simId: string) => `/api/whatsapp/fleet/${encodeURIComponent(simId)}/reconnect`,
} as const;

export const COPY_FEEDBACK_RESET_MS = 1800;
export const PAIRING_CODE_COPY_RESET_MS = 2000;
export const ONE_SECOND_INTERVAL_MS = 1000;

export const SIM_TIER_OPTIONS = ['PRIMARY_MASTER', 'SECONDARY', 'BACKUP', 'OUTREACH'] as const;
export type SimTier = (typeof SIM_TIER_OPTIONS)[number];
export const SIM_TIER_STORAGE_KEY_PREFIX = 'wc_sim_tier_';
