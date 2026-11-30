/**
 * CampaignHubData.data.ts
 * Types and tab definitions for the 3-stream CampaignHub.
 */

export type CampaignStream = 'EMAIL_CAMPAIGN' | 'PART_1' | 'PART_6_IMRAN';

export type CampaignLeadStatus =
  'NEW' | 'CONTACTED' | 'REPLIED' | 'QUALIFIED' | 'CONVERTED' | 'BOUNCED' | 'UNSUBSCRIBED';

export interface CampaignLeadRow {
  id: string;
  stream: CampaignStream;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  source?: string;
  status: CampaignLeadStatus;
  notes?: string;
  assignedTo?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CampaignTabConfig {
  id: CampaignStream;
  label: string;
  shortLabel: string;
  description: string;
  sheetTabName: string;
}

export const CAMPAIGN_TABS: CampaignTabConfig[] = [
  {
    id: 'EMAIL_CAMPAIGN',
    label: 'Email Campaign Results',
    shortLabel: 'Email Campaign',
    description: 'Outbound email campaign replies, bounces, and qualified prospects.',
    sheetTabName: 'Email Campaign Results',
  },
  {
    id: 'PART_1',
    label: 'Part 1',
    shortLabel: 'Part 1',
    description: 'Part 1 campaign batch leads and outreach status tracking.',
    sheetTabName: 'Part 1',
  },
  {
    id: 'PART_6_IMRAN',
    label: 'Part 6 (Imran Leads)',
    shortLabel: 'Part 6 (Imran)',
    description: 'Dedicated Part 6 Imran Leads stream for follow-up and conversion.',
    sheetTabName: 'Part 6 (Imran Leads)',
  },
];

export const CAMPAIGN_LEAD_STATUSES: CampaignLeadStatus[] = [
  'NEW',
  'CONTACTED',
  'REPLIED',
  'QUALIFIED',
  'CONVERTED',
  'BOUNCED',
  'UNSUBSCRIBED',
];
