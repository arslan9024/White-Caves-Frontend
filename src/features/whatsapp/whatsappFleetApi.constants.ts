export const WHATSAPP_FLEET_API_ROUTES = {
  HEALTH: '/api/whatsapp/fleet/health',
  SIMS: '/api/whatsapp/fleet/sims',
  sim: (phoneDigits: string) => `/api/whatsapp/fleet/sims/${encodeURIComponent(phoneDigits)}`,
  updateSim: (phoneDigits: string) => `/api/whatsapp/fleet/${encodeURIComponent(phoneDigits)}`,
  simRecover: (phoneDigits: string) =>
    `/api/whatsapp/fleet/sims/${encodeURIComponent(phoneDigits)}/recover`,
  simReconcile: (phoneDigits: string) =>
    `/api/whatsapp/fleet/sims/${encodeURIComponent(phoneDigits)}/reconcile`,
  simPairingStatus: (phoneDigits: string) =>
    `/api/whatsapp/fleet/sims/${encodeURIComponent(phoneDigits)}/pairing-status`,
  simPairingAbort: (phoneDigits: string) =>
    `/api/whatsapp/fleet/sims/${encodeURIComponent(phoneDigits)}/abort`,
  fleetPair: (phoneDigitsOrEncoded: string, alreadyEncoded = false) =>
    `/api/whatsapp/fleet/${alreadyEncoded ? phoneDigitsOrEncoded : encodeURIComponent(phoneDigitsOrEncoded)}/pair`,
  fleetReconnect: (phoneDigits: string) =>
    `/api/whatsapp/fleet/${encodeURIComponent(phoneDigits)}/reconnect`,
} as const;

export const COPY_FEEDBACK_RESET_MS = 1800;
export const PAIRING_CODE_COPY_RESET_MS = 2000;
export const ONE_SECOND_INTERVAL_MS = 1000;

export const SIM_TIER_OPTIONS = ['PRIMARY_MASTER', 'SECONDARY', 'BACKUP', 'OUTREACH'] as const;
export type SimTier = (typeof SIM_TIER_OPTIONS)[number];
export const SIM_TIER_STORAGE_KEY_PREFIX = 'wc_sim_tier_';
