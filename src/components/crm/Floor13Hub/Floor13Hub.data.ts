export interface BentoKpiItem {
  id: string;
  label: string;
  value: string | number;
  sublabel: string;
  accent: 'red' | 'slate' | 'emerald' | 'amber';
  route: string;
}

export const FLOOR13_BENTO_KPIS: BentoKpiItem[] = [
  {
    id: 'active-listings',
    label: 'Active Listings',
    value: 48,
    sublabel: 'DAMAC Hills 2 Vacant',
    accent: 'slate',
    route: '/dashboard/inventory',
  },
  {
    id: 'hot-linda-leads',
    label: 'Hot Linda Leads',
    value: 19,
    sublabel: 'SLA < 5 min',
    accent: 'red',
    route: '/aicc-sanctum/linda',
  },
  {
    id: 'todays-viewings',
    label: "Today's Viewings",
    value: 7,
    sublabel: '3 Vardon · 4 Claret',
    accent: 'emerald',
    route: '/dashboard/viewings',
  },
  {
    id: 'pending-dld',
    label: 'Pending DLD Contracts',
    value: 5,
    sublabel: 'Form A / Ejari',
    accent: 'amber',
    route: '/dashboard/deals',
  },
  {
    id: 'expiring-pdcs',
    label: 'Expiring PDCs (7d)',
    value: 4,
    sublabel: 'AED 142,500 due',
    accent: 'red',
    route: '/dashboard/tenancies',
  },
  {
    id: 'renewals-90d',
    label: '90-Day Renewals',
    value: 11,
    sublabel: 'Decree 43 Ready',
    accent: 'slate',
    route: '/dashboard/renewals',
  },
];

export const AICC_SANCTUM_SUMMARY = {
  activeSupervisors: 12,
  lindaThreadsOpen: 24,
  imranCampaignIsolated: true,
  campaignRoiPercent: 340,
  coBrokingAgentD2Matches: 6,
  portalXmlSyncStatus: 'Active (Property Finder, Bayut, Dubizzle, Skyloov)',
};
