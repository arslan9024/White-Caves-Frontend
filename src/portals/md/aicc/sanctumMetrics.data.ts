/**
 * sanctumMetrics.data.ts — Static & derived KPI summary cards for AICC-Sanctum
 * @compliance AEG-042 (<350 lines), AEG-057 (Data/Logic Separation)
 */

import type { ClassifiedData } from '../../../routing/routeTier.types';

export interface SanctumMetricItem {
  label: string;
  val: string;
  sub: string;
}

export function buildSanctumMetrics(
  standbyCount: number
): readonly ClassifiedData<SanctumMetricItem>[] {
  return [
    {
      classification: 'CONFIDENTIAL',
      payload: {
        label: 'MESH_TOPOLOGY 1-12-108 Authority',
        val: 'Arslan Malik (MD)',
        sub: '13,081 Fixed Seats • 5 Operational AI Supervisors',
      },
    },
    {
      classification: 'CONFIDENTIAL',
      payload: {
        label: 'Operational AI Supervisors',
        val: 'Diana · Daisy · Mary · Linda · Henry',
        sub: 'Each seated at SUP-DD-M-01-1 with full AM → Mgr → Dir chain',
      },
    },
    {
      classification: 'CONFIDENTIAL',
      payload: {
        label: 'Active WhatsApp Fleet',
        val: '10 Numbers',
        sub: 'AI Linda (SUP-08-1-01-1) • +971505760056 + 9 Hunters',
      },
    },
    {
      classification: 'CONFIDENTIAL',
      payload: {
        label: 'Record Keeper & Reserve',
        val: `AI Henry • ${standbyCount} Standby`,
        sub: 'SUP-11-1-01-1 (Sole Male AI) • 6 DMS Open Human Tiers',
      },
    },
  ];
}
