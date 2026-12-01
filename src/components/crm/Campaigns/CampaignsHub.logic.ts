export interface CampaignPlaybook {
  id: string;
  title: string;
  audience: 'Tenant' | 'Landlord' | 'Agent D2';
  status: 'Active' | 'Paused' | 'Stopped';
  sentCount: number;
  repliedCount: number;
  viewingsBooked: number;
}

export const PORTAL_XML_SUPERVISOR = {
  seatCode: 'SUP-06-1-02-1',
  name: 'Tariq (Portal XML Supervisor)',
  feedEndpoint: '/api/feeds/portals.xml',
  portals: ['Property Finder', 'Bayut', 'Dubizzle', 'Skyloov'],
} as const;

export const DAMAC_HILLS_2_PLAYBOOKS: CampaignPlaybook[] = [
  {
    id: 'pb-a',
    title: 'Playbook A: Vacant Cluster Villa Alert',
    audience: 'Tenant',
    status: 'Active',
    sentCount: 142,
    repliedCount: 38,
    viewingsBooked: 11,
  },
  {
    id: 'pb-b',
    title: 'Playbook B: Landlord Vacant Unit Fast-Lease',
    audience: 'Landlord',
    status: 'Active',
    sentCount: 84,
    repliedCount: 19,
    viewingsBooked: 6,
  },
  {
    id: 'pb-c',
    title: 'Playbook C: 90-Day Renewal Check-In',
    audience: 'Tenant',
    status: 'Paused',
    sentCount: 55,
    repliedCount: 14,
    viewingsBooked: 4,
  },
  {
    id: 'pb-d',
    title: 'Playbook D: Agent D2 Weekly Inventory Blast',
    audience: 'Agent D2',
    status: 'Active',
    sentCount: 68,
    repliedCount: 22,
    viewingsBooked: 8,
  },
];

export function isWithinDubaiQuietHours(hourDubai: number): boolean {
  return hourDubai >= 9 && hourDubai < 20.5;
}

export function isContactEligibleForCampaign(optIn: boolean, hoursSinceLastMsg: number): boolean {
  return optIn && hoursSinceLastMsg >= 72;
}
