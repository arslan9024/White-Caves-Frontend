import type { FleetLinkTone } from './fleetLinkBridge.types';

export const FLEET_HEALTH_ENDPOINT = '/api/whatsapp/fleet/health';
export const FLEET_PAIR_ENDPOINT_PREFIX = '/api/whatsapp/fleet';
export const FLEET_PAIR_ENDPOINT_SUFFIX = '/pair';
export const FLEET_LINK_REFRESH_MS = 15000;

export const FLEET_TONE_CLASSES: Readonly<Record<FleetLinkTone, string>> = {
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  rose: 'bg-red-500/15 text-red-300 border-red-500/40',
  slate: 'bg-slate-800 text-slate-300 border-slate-700',
};
