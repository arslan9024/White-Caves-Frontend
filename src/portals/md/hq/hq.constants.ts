import type { HubOverviewPayload, RegistryTabId, TowerFloor } from './hq.types';

export const HQ_API_ENDPOINT = '/api/md/hub-overview';

export const HQ_FALLBACK_OVERVIEW: HubOverviewPayload = {
  kpis: {
    activeStaff: 142,
    activeDeals: 38,
    ebitdaAed: 4_850_000,
    complianceScore: 98.4,
  },
  registries: {
    departments: 12,
    roles: 108,
    employees: 142,
    properties: 312,
    stakeholders: 84,
    leads: 640,
    deals: 38,
  },
  generatedAt: '2026-12-23T00:00:00.000Z',
};

export const REGISTRY_TABS: ReadonlyArray<{ id: RegistryTabId; label: string }> = [
  { id: 'departments', label: 'Departments' },
  { id: 'roles', label: 'Roles' },
  { id: 'employees', label: 'Employees' },
  { id: 'properties', label: 'Properties' },
  { id: 'stakeholders', label: 'Stakeholders' },
  { id: 'leads', label: 'Leads' },
  { id: 'deals', label: 'Deals' },
];

const BASE_DEPARTMENTS: ReadonlyArray<{
  floor: number;
  code: string;
  dept: string;
  director: string;
  title: string;
}> = [
  {
    floor: 13,
    code: 'MD-13',
    dept: 'Managing Director Office',
    director: 'Arslan Malik',
    title: 'Founder & Managing Director',
  },
  {
    floor: 12,
    code: 'DEPT-12',
    dept: 'Executive Operations & COO',
    director: 'Zoe',
    title: 'Chief Operating Officer',
  },
  {
    floor: 11,
    code: 'DEPT-11',
    dept: 'Finance, VAT & Escrow',
    director: 'Tariq Al-Mansoor',
    title: 'Director of Finance',
  },
  {
    floor: 10,
    code: 'DEPT-10',
    dept: 'Legal, DLD & Ejari Compliance',
    director: 'Nadia Al-Hashimi',
    title: 'Director of Legal',
  },
  {
    floor: 9,
    code: 'DEPT-09',
    dept: 'Luxury & Off-Plan Sales',
    director: 'Rami Khoury',
    title: 'Director of Sales',
  },
  {
    floor: 8,
    code: 'DEPT-08',
    dept: 'Secondary Market Brokerage',
    director: 'Omar Farooq',
    title: 'Director of Brokerage',
  },
  {
    floor: 7,
    code: 'DEPT-07',
    dept: 'Commercial & Industrial',
    director: 'Hassan Darwish',
    title: 'Director of Commercial',
  },
  {
    floor: 6,
    code: 'DEPT-06',
    dept: 'Property Management & Snagging',
    director: 'Samira Haddad',
    title: 'Director of Property Mgmt',
  },
  {
    floor: 5,
    code: 'DEPT-05',
    dept: 'Residential Leasing',
    director: 'Clara Vance',
    title: 'Director of Leasing',
  },
  {
    floor: 4,
    code: 'DEPT-04',
    dept: 'Marketing & Lead Generation',
    director: 'Maya Lin',
    title: 'Director of Marketing',
  },
  {
    floor: 3,
    code: 'DEPT-03',
    dept: 'People, HR & RERA Licensing',
    director: 'Zainab Qureshi',
    title: 'Director of HR',
  },
  {
    floor: 2,
    code: 'DEPT-02',
    dept: 'IT, Cloud & Sovereign AI',
    director: 'Aegis-Sterling',
    title: 'Director of Engineering',
  },
  {
    floor: 1,
    code: 'DEPT-01',
    dept: 'Client Concierge & Reception',
    director: 'Layla Noor',
    title: 'Director of Concierge',
  },
];

export const TOWER_FLOORS: readonly TowerFloor[] = BASE_DEPARTMENTS.map(item => ({
  floorNumber: item.floor,
  code: item.code,
  departmentName: item.dept,
  directorName: item.director,
  directorTitle: item.title,
  headcount: item.floor === 13 ? 4 : 10 + (item.floor % 5),
  activeDeals: item.floor >= 5 && item.floor <= 9 ? 6 + (item.floor % 4) : 2,
  compliancePct: 97 + (item.floor % 3),
  squads: Array.from({ length: 9 }, (_, idx) => ({
    squadCode: `SQD-${String(item.floor).padStart(2, '0')}-${idx + 1}`,
    squadName: `${item.dept.split(' ')[0]} Squad ${idx + 1}`,
    supervisorName: `SUP-${String(item.floor).padStart(2, '0')}-0${idx + 1}`,
    activeTasks: 2 + ((item.floor + idx) % 5),
    slaCompliancePct: 95 + ((item.floor + idx) % 5),
  })),
  rupTasks: [
    {
      id: `RUP-${item.floor}-1`,
      title: `${item.dept} weekly DLD & SLA audit`,
      actor: item.director,
      status: 'IN_PROGRESS',
      priority: 'HIGH',
    },
    {
      id: `RUP-${item.floor}-2`,
      title: `Squad capacity & RERA renewal check`,
      actor: `SUP-${String(item.floor).padStart(2, '0')}-01`,
      status: 'REVIEW',
      priority: 'MEDIUM',
    },
  ],
}));
