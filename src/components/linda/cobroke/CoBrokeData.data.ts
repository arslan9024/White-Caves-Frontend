export type DealType = 'LEASING' | 'SALE';
export type Direction = 'ASKING' | 'PROVIDING';
export type CounterpartyRole = 'TENANT' | 'LANDLORD' | 'BUYER' | 'SELLER';

export type CoBrokeCaseCode =
  | 'CASE_1_LEASING_ASKING_TENANT'
  | 'CASE_2_LEASING_PROVIDING_LANDLORD'
  | 'CASE_3_LEASING_ASKING_LANDLORD'
  | 'CASE_4_LEASING_PROVIDING_TENANT'
  | 'CASE_5_SALE_ASKING_BUYER'
  | 'CASE_6_SALE_PROVIDING_SELLER'
  | 'CASE_7_SALE_ASKING_SELLER'
  | 'CASE_8_SALE_PROVIDING_BUYER';

export interface PartnerAgentItem {
  id: string;
  fullName: string;
  phoneE164: string;
  email?: string;
  brokerageName?: string;
  sourceTag: string;
  communityFocus: string;
  defaultCommissionSplit: number;
  active: boolean;
  createdAt: string;
}

export interface CoBrokeThreadItem {
  id: string;
  partnerAgentId: string;
  partnerAgent?: PartnerAgentItem;
  dealType: DealType;
  direction: Direction;
  counterpartyRole: CounterpartyRole;
  caseCode: CoBrokeCaseCode;
  community: string;
  layoutCode?: string;
  bedrooms?: number;
  budgetOrPriceAed?: number;
  chequesCount?: number;
  matchedPropertyIds: string[];
  matchedLeadIds: string[];
  reraFormIStatus: 'PENDING' | 'SENT' | 'SIGNED';
  status: 'OPEN' | 'MATCHED' | 'VIEWING_BOOKED' | 'CLOSED';
  rawMessage: string;
  createdAt: string;
}

export interface CaseBadgeMeta {
  code: CoBrokeCaseCode;
  label: string;
  bgLight: string;
  bgDark: string;
  colorLight: string;
  colorDark: string;
  description: string;
}

export const CASE_BADGE_REGISTRY: Record<CoBrokeCaseCode, CaseBadgeMeta> = {
  CASE_1_LEASING_ASKING_TENANT: {
    code: 'CASE_1_LEASING_ASKING_TENANT',
    label: 'Case 1: Lease • Asking • Tenant',
    bgLight: '#EFF6FF',
    bgDark: 'rgba(30, 58, 138, 0.4)',
    colorLight: '#1D4ED8',
    colorDark: '#93C5FD',
    description: 'Co-broker has tenant, seeking our rental villa',
  },
  CASE_2_LEASING_PROVIDING_LANDLORD: {
    code: 'CASE_2_LEASING_PROVIDING_LANDLORD',
    label: 'Case 2: Lease • Providing • Landlord',
    bgLight: '#ECFDF5',
    bgDark: 'rgba(6, 78, 59, 0.4)',
    colorLight: '#047857',
    colorDark: '#6EE7B7',
    description: 'Co-broker has landlord rental listing',
  },
  CASE_3_LEASING_ASKING_LANDLORD: {
    code: 'CASE_3_LEASING_ASKING_LANDLORD',
    label: 'Case 3: Lease • Asking • Landlord',
    bgLight: '#F5F3FF',
    bgDark: 'rgba(76, 29, 149, 0.4)',
    colorLight: '#6D28D9',
    colorDark: '#C4B5FD',
    description: 'Co-broker represents landlord seeking our tenant',
  },
  CASE_4_LEASING_PROVIDING_TENANT: {
    code: 'CASE_4_LEASING_PROVIDING_TENANT',
    label: 'Case 4: Lease • Providing • Tenant',
    bgLight: '#F0FDF4',
    bgDark: 'rgba(20, 83, 45, 0.4)',
    colorLight: '#15803D',
    colorDark: '#86EFAC',
    description: 'Co-broker brings tenant for our rental inventory',
  },
  CASE_5_SALE_ASKING_BUYER: {
    code: 'CASE_5_SALE_ASKING_BUYER',
    label: 'Case 5: Sale • Asking • Buyer',
    bgLight: '#FFFBEB',
    bgDark: 'rgba(120, 53, 15, 0.4)',
    colorLight: '#B45309',
    colorDark: '#FDE68A',
    description: 'Co-broker has buyer, seeking our sale villa',
  },
  CASE_6_SALE_PROVIDING_SELLER: {
    code: 'CASE_6_SALE_PROVIDING_SELLER',
    label: 'Case 6: Sale • Providing • Seller',
    bgLight: '#FFF1F2',
    bgDark: 'rgba(136, 19, 55, 0.4)',
    colorLight: '#BE123C',
    colorDark: '#FDA4AF',
    description: 'Co-broker has direct seller unit',
  },
  CASE_7_SALE_ASKING_SELLER: {
    code: 'CASE_7_SALE_ASKING_SELLER',
    label: 'Case 7: Sale • Asking • Seller',
    bgLight: '#FAF5FF',
    bgDark: 'rgba(88, 28, 135, 0.4)',
    colorLight: '#7E22CE',
    colorDark: '#D8B4FE',
    description: 'Co-broker represents seller seeking our buyer',
  },
  CASE_8_SALE_PROVIDING_BUYER: {
    code: 'CASE_8_SALE_PROVIDING_BUYER',
    label: 'Case 8: Sale • Providing • Buyer',
    bgLight: '#FDF4FF',
    bgDark: 'rgba(112, 26, 117, 0.4)',
    colorLight: '#A21CAF',
    colorDark: '#F0ABFC',
    description: 'Co-broker brings ready buyer for our listings',
  },
};

export const INITIAL_DEMO_THREADS: CoBrokeThreadItem[] = [
  {
    id: 'thread_d2_001',
    partnerAgentId: 'agent_d2_1',
    partnerAgent: {
      id: 'agent_d2_1',
      fullName: 'Hamza agent D2',
      phoneE164: '+971501112233',
      email: 'hamza.broker@apexrealty.ae',
      brokerageName: 'Apex Premier Realty',
      sourceTag: 'AGENT_D2',
      communityFocus: 'DAMAC Hills 2',
      defaultCommissionSplit: 0.5,
      active: true,
      createdAt: new Date().toISOString(),
    },
    dealType: 'LEASING',
    direction: 'ASKING',
    counterpartyRole: 'TENANT',
    caseCode: 'CASE_1_LEASING_ASKING_TENANT',
    community: 'DAMAC Hills 2',
    bedrooms: 3,
    budgetOrPriceAed: 95000,
    matchedPropertyIds: ['prop_dh2_pacific_01', 'prop_dh2_clivia_02'],
    matchedLeadIds: [],
    reraFormIStatus: 'PENDING',
    status: 'MATCHED',
    rawMessage:
      'Hi Linda, looking for 3BR villa in DAMAC Hills 2 for rent. Direct tenant budget 95k.',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
  },
  {
    id: 'thread_d2_002',
    partnerAgentId: 'agent_d2_2',
    partnerAgent: {
      id: 'agent_d2_2',
      fullName: 'Tariq Agent D2',
      phoneE164: '+971559988776',
      email: 'tariq@skylineproperties.ae',
      brokerageName: 'Skyline Properties Dubai',
      sourceTag: 'AGENT_D2',
      communityFocus: 'DAMAC Hills 2',
      defaultCommissionSplit: 0.5,
      active: true,
      createdAt: new Date().toISOString(),
    },
    dealType: 'SALE',
    direction: 'PROVIDING',
    counterpartyRole: 'SELLER',
    caseCode: 'CASE_6_SALE_PROVIDING_SELLER',
    community: 'DAMAC Hills 2',
    bedrooms: 4,
    budgetOrPriceAed: 1850000,
    matchedPropertyIds: [],
    matchedLeadIds: ['lead_vip_buyer_99'],
    reraFormIStatus: 'SENT',
    status: 'VIEWING_BOOKED',
    rawMessage: 'I have direct seller 4BR in DH2 Camellia. Price 1.85M negotiable. Form I signed.',
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
];
