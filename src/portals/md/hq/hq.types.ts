export type RegistryTabId =
  'departments' | 'roles' | 'employees' | 'properties' | 'stakeholders' | 'leads' | 'deals';

export interface HubKpis {
  activeStaff: number;
  activeDeals: number;
  ebitdaAed: number;
  complianceScore: number;
}

export interface HubRegistryCounts {
  departments: number;
  roles: number;
  employees: number;
  properties: number;
  stakeholders: number;
  leads: number;
  deals: number;
}

export interface HubOverviewPayload {
  kpis: HubKpis;
  registries: HubRegistryCounts;
  registryPreviews?: Partial<Record<RegistryTabId, MaskedRegistryRow[]>>;
  generatedAt: string;
}

export interface FloorSquadSummary {
  squadCode: string;
  squadName: string;
  supervisorName: string;
  activeTasks: number;
  slaCompliancePct: number;
}

export interface FloorRupTask {
  id: string;
  title: string;
  actor: string;
  status: 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface TowerFloor {
  floorNumber: number;
  code: string;
  departmentName: string;
  directorName: string;
  directorTitle: string;
  headcount: number;
  activeDeals: number;
  compliancePct: number;
  squads: FloorSquadSummary[];
  rupTasks: FloorRupTask[];
}

export interface MaskedRegistryRow {
  id: string;
  primaryLabel: string;
  secondaryLabel: string;
  status: string;
  maskedDetail: string;
}
