// src/pages/serverStatus/whatsappFleet.constants.ts

export const FLEET_FILTERS = ['ALL', 'ONLINE', 'OFFLINE'] as const;
export type FleetFilter = (typeof FLEET_FILTERS)[number];

export const DEFAULT_HUNTER_ROLE = 'Hunter Outreach';

export const POST_RECONNECT_POLL_DELAYS_MS = [3000, 6000, 10000] as const;

export const FLEET_API_ENDPOINTS = {
  ACCOUNTS: '/api/linda/pool/accounts',
  CONNECT_ALL: '/api/linda/pool/connect-all',
  connectOne: (phone: string) => `/api/linda/pool/${encodeURIComponent(phone)}/connect`,
} as const;
