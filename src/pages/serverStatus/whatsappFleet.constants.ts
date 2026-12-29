// src/pages/serverStatus/whatsappFleet.constants.ts

export const FLEET_FILTERS = ['ALL', 'ONLINE', 'OFFLINE'] as const;
export type FleetFilter = (typeof FLEET_FILTERS)[number];

export const DEFAULT_HUNTER_ROLE = 'Hunter Outreach';

export const POST_RECONNECT_POLL_DELAYS_MS = [3000, 6000, 10000] as const;

export const FLEET_API_ENDPOINTS = {
  ACCOUNTS: '/api/linda/pool/accounts',
  CONNECT_ALL: '/api/linda/pool/connect-all',
  RECONNECT_ALL: '/api/whatsapp/fleet/reconnect-all',
  connectOne: (phone: string) => `/api/linda/pool/${encodeURIComponent(phone)}/connect`,
  reconnectOne: (phoneDigits: string) =>
    `/api/whatsapp/fleet/${encodeURIComponent(phoneDigits)}/reconnect`,
  FLEET_BASE: '/api/whatsapp/fleet',
  updateSim: (phoneDigits: string) => `/api/whatsapp/fleet/${encodeURIComponent(phoneDigits)}`,
  SIMS: '/api/whatsapp/fleet/sims',
  deleteSim: (phoneDigits: string) => `/api/whatsapp/fleet/sims/${encodeURIComponent(phoneDigits)}`,
} as const;

export const FLEET_SIM_ROLES = ['hunter', 'servant', 'probation', 'master'] as const;
export const FLEET_PACING_PROFILES = [
  'HUNTER_OUTREACH',
  'PROBATION_2X_STRICT',
  'STANDARD',
  'PRIMARY_MASTER_CLOSER',
] as const;
