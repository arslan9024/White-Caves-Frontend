import type { CampaignHealthStatus } from './acquisitionKpiStrip.types';

export const HEALTH_STYLES: Record<CampaignHealthStatus, string> = {
  HEALTHY: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  WARNING: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  CRITICAL: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  NO_SPEND: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
};
