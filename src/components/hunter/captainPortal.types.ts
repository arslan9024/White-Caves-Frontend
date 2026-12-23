export type CaptainTabId = 'lookup' | 'leads' | 'rent-inventory' | 'sale-inventory';

export type CaptainLeadStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'FOLLOW_UP'
  | 'AVAILABLE_FOR_RENT'
  | 'AVAILABLE_FOR_SALE'
  | 'NOT_INTERESTED';

export interface CaptainLookupForm {
  area: string;
  cluster: string;
  unitNumber: string;
  dewaPremiseNumber: string;
  municipalityNumber: string;
  registrationNumber: string;
}

export interface CaptainOwnerDetails {
  propertyId: string;
  area: string;
  cluster: string;
  unitNumber: string;
  dewaPremiseNumber: string | null;
  municipalityNumber: string | null;
  registrationNumber: string | null;
  ownerName: string;
  ownerMobile: string | null;
  ownerEmail: string | null;
}

export interface CaptainLeadItem {
  id: string;
  propertyId: string;
  area: string;
  cluster: string;
  unitNumber: string;
  ownerName: string;
  ownerMobile: string | null;
  ownerEmail: string | null;
  status: CaptainLeadStatus;
  assignedTo: string;
  updatedAt: string;
}

export interface CaptainInventoryItem {
  id: string;
  leadId: string;
  area: string;
  cluster: string;
  unitNumber: string;
  ownerName: string;
  ownerMobile: string | null;
  purpose: 'RENT' | 'SALE';
  status: string;
  updatedAt: string;
}
