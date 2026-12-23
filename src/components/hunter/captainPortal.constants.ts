import type { CaptainLeadStatus, CaptainLookupForm, CaptainTabId } from './captainPortal.types';

export const CAPTAIN_DEFAULT_AREA = 'Damac Hills 2';

export const CAPTAIN_AREAS = [
  'Damac Hills 2',
  'Damac Hills',
  'Dubai Marina',
  'Downtown Dubai',
  'Business Bay',
] as const;

export const CAPTAIN_TABS: ReadonlyArray<{ id: CaptainTabId; label: string }> = [
  { id: 'lookup', label: 'Lookup & Intake' },
  { id: 'leads', label: 'My Leads' },
  { id: 'rent-inventory', label: 'Available for Rent' },
  { id: 'sale-inventory', label: 'Available for Sale' },
];

export const CAPTAIN_STATUS_OPTIONS: ReadonlyArray<{ value: CaptainLeadStatus; label: string }> = [
  { value: 'NEW', label: 'New' },
  { value: 'CONTACTED', label: 'Contacted' },
  { value: 'FOLLOW_UP', label: 'Follow Up' },
  { value: 'AVAILABLE_FOR_RENT', label: 'Available for Rent' },
  { value: 'AVAILABLE_FOR_SALE', label: 'Available for Sale' },
  { value: 'NOT_INTERESTED', label: 'Not Interested' },
];

export const INITIAL_CAPTAIN_LOOKUP_FORM: CaptainLookupForm = {
  area: CAPTAIN_DEFAULT_AREA,
  cluster: '',
  unitNumber: '',
  dewaPremiseNumber: '',
  municipalityNumber: '',
  registrationNumber: '',
};

export const CAPTAIN_API_ENDPOINTS = {
  OWNER_LOOKUP: '/api/captain/owner-lookup',
  CLAIM_LEAD: '/api/captain/leads/claim',
  MY_LEADS: '/api/captain/leads',
  INVENTORY: '/api/captain/inventory',
} as const;
