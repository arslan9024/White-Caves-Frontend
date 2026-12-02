/**
 * TerminalCommandDashboard.data.ts
 * Static configuration & initial state for the 2-column Terminal & Command Dashboard.
 */
import type { LogChannelTab } from './terminalCommandDashboard.fp';

export interface CampaignKpiStats {
  sent: number;
  delivered: number;
  replied: number;
  failed: number;
  nextSendEtaSeconds: number;
}

export interface InboundFeedItem {
  id: string;
  from: string;
  body: string;
  simPhone?: string;
  classification?: string;
  timestamp: string;
}

export const INITIAL_KPI_STATS: CampaignKpiStats = {
  sent: 0,
  delivered: 0,
  replied: 0,
  failed: 0,
  nextSendEtaSeconds: 0,
};

export const OUTPUT_CHANNEL_TABS: LogChannelTab[] = [
  'All',
  'DH2 Part 1',
  'DH2 Part 6',
  'WhatsApp Engine',
  'Guardrails',
];

export const DEFAULT_DH2_TEMPLATE =
  'Hello {{ownerName}}, White Caves Real Estate has verified tenant demand for {{cluster}} ({{unitRef}}). Would you like a free rental valuation?';
