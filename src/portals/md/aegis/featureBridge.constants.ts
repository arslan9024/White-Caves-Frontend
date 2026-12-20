/**
 * @file featureBridge.constants.ts
 * @description Constants and status styles for the AEG-112 Zoe -> AEGIS Feature Bridge panel.
 */

import type { FeatureTicketStatus } from './featureBridge.types';

export const FEATURE_BRIDGE_ENDPOINT = '/api/aegis/feature-bridge';

export const FEATURE_BRIDGE_DEPARTMENTS: readonly {
  readonly code: string;
  readonly label: string;
}[] = [
  { code: 'DEPT-01', label: 'DEPT-01 · Executive & Strategy' },
  { code: 'DEPT-02', label: 'DEPT-02 · Sales & Leasing' },
  { code: 'DEPT-03', label: 'DEPT-03 · Property Management' },
  { code: 'DEPT-04', label: 'DEPT-04 · Legal & DLD Compliance' },
  { code: 'DEPT-05', label: 'DEPT-05 · Finance & Accounting' },
  { code: 'DEPT-06', label: 'DEPT-06 · Marketing & Lead Gen' },
];

export const FEATURE_TICKET_STATUS_CLASSES: Readonly<Record<FeatureTicketStatus, string>> = {
  QUEUED: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  IN_PROGRESS: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
  SHIPPED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
};

export const FEATURE_TICKET_NEXT_STATUS: Readonly<
  Record<FeatureTicketStatus, FeatureTicketStatus | null>
> = {
  QUEUED: 'IN_PROGRESS',
  IN_PROGRESS: 'SHIPPED',
  SHIPPED: null,
};

export const FEATURE_TICKET_ACTION_LABELS: Readonly<
  Record<Exclude<FeatureTicketStatus, 'SHIPPED'>, string>
> = {
  QUEUED: 'Start Triage',
  IN_PROGRESS: 'Mark Shipped',
};
