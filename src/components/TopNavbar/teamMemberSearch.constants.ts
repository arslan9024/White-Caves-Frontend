export type TeamDomain = 'ZOE_SANCTUM' | 'AEGIS_ENGINEERING';

export interface SearchableTeamMember {
  readonly id: string;
  readonly name: string;
  readonly roleTitle: string;
  readonly departmentName: string;
  readonly team: TeamDomain;
  readonly teamLabel: string;
  readonly route: string;
}

export const DEFAULT_TEAM_SEARCH_LIMIT = 8;

export const TEAM_LABELS: Readonly<Record<TeamDomain, string>> = {
  ZOE_SANCTUM: 'Zoe · AICC-Sanctum',
  AEGIS_ENGINEERING: 'AEGIS · Engineering',
};

export const TEAM_ROUTE_PREFIXES: Readonly<Record<TeamDomain, string>> = {
  ZOE_SANCTUM: '/dashboard/aicc-sanctum',
  AEGIS_ENGINEERING: '/dashboard/aegis-command',
};

export const AEGIS_ENGINEERING_DIRECTORS: readonly SearchableTeamMember[] = [
  {
    id: 'aegis-dir-01',
    name: '@Turing',
    roleTitle: 'Director of Architecture & Multi-Agent Orchestration',
    departmentName: 'Architecture',
    team: 'AEGIS_ENGINEERING',
    teamLabel: TEAM_LABELS.AEGIS_ENGINEERING,
    route: `${TEAM_ROUTE_PREFIXES.AEGIS_ENGINEERING}?member=aegis-dir-01`,
  },
  {
    id: 'aegis-dir-02',
    name: '@Hejlsberg',
    roleTitle: 'Director of TypeScript & Static Type Safety',
    departmentName: 'TypeScript/Typecheck',
    team: 'AEGIS_ENGINEERING',
    teamLabel: TEAM_LABELS.AEGIS_ENGINEERING,
    route: `${TEAM_ROUTE_PREFIXES.AEGIS_ENGINEERING}?member=aegis-dir-02`,
  },
  {
    id: 'aegis-dir-03',
    name: '@Beck',
    roleTitle: 'Director of Automated Testing & Vitest Verification',
    departmentName: 'Testing/Vitest',
    team: 'AEGIS_ENGINEERING',
    teamLabel: TEAM_LABELS.AEGIS_ENGINEERING,
    route: `${TEAM_ROUTE_PREFIXES.AEGIS_ENGINEERING}?member=aegis-dir-03`,
  },
  {
    id: 'aegis-dir-04',
    name: '@Diffie',
    roleTitle: 'Director of Security & Verification Gates',
    departmentName: 'Security/Gates',
    team: 'AEGIS_ENGINEERING',
    teamLabel: TEAM_LABELS.AEGIS_ENGINEERING,
    route: `${TEAM_ROUTE_PREFIXES.AEGIS_ENGINEERING}?member=aegis-dir-04`,
  },
  {
    id: 'aegis-dir-05',
    name: '@Knuth',
    roleTitle: 'Director of Deduplication & Algorithmic Optimization',
    departmentName: 'Deduplication/Optimization',
    team: 'AEGIS_ENGINEERING',
    teamLabel: TEAM_LABELS.AEGIS_ENGINEERING,
    route: `${TEAM_ROUTE_PREFIXES.AEGIS_ENGINEERING}?member=aegis-dir-05`,
  },
  {
    id: 'aegis-dir-06',
    name: '@Dijkstra',
    roleTitle: 'Director of 12-Way Wilkes Architecture & File Limits',
    departmentName: '12-Way Refactoring',
    team: 'AEGIS_ENGINEERING',
    teamLabel: TEAM_LABELS.AEGIS_ENGINEERING,
    route: `${TEAM_ROUTE_PREFIXES.AEGIS_ENGINEERING}?member=aegis-dir-06`,
  },
  {
    id: 'aegis-dir-07',
    name: '@Codd',
    roleTitle: 'Director of Backend Services & Prisma Schema',
    departmentName: 'Backend/Prisma',
    team: 'AEGIS_ENGINEERING',
    teamLabel: TEAM_LABELS.AEGIS_ENGINEERING,
    route: `${TEAM_ROUTE_PREFIXES.AEGIS_ENGINEERING}?member=aegis-dir-07`,
  },
  {
    id: 'aegis-dir-08',
    name: '@Kay',
    roleTitle: 'Director of Frontend CRM & React Architecture',
    departmentName: 'Frontend/React',
    team: 'AEGIS_ENGINEERING',
    teamLabel: TEAM_LABELS.AEGIS_ENGINEERING,
    route: `${TEAM_ROUTE_PREFIXES.AEGIS_ENGINEERING}?member=aegis-dir-08`,
  },
  {
    id: 'aegis-dir-09',
    name: '@BernersLee',
    roleTitle: 'Director of Next.js Web Portal & SEO',
    departmentName: 'Next.js/Web',
    team: 'AEGIS_ENGINEERING',
    teamLabel: TEAM_LABELS.AEGIS_ENGINEERING,
    route: `${TEAM_ROUTE_PREFIXES.AEGIS_ENGINEERING}?member=aegis-dir-09`,
  },
  {
    id: 'aegis-dir-10',
    name: '@Wozniak',
    roleTitle: 'Director of Cross-Platform Mobile Engineering',
    departmentName: 'Mobile',
    team: 'AEGIS_ENGINEERING',
    teamLabel: TEAM_LABELS.AEGIS_ENGINEERING,
    route: `${TEAM_ROUTE_PREFIXES.AEGIS_ENGINEERING}?member=aegis-dir-10`,
  },
  {
    id: 'aegis-dir-11',
    name: '@Shannon',
    roleTitle: 'Director of Knowledge & Learning Systems',
    departmentName: 'Knowledge/Learning',
    team: 'AEGIS_ENGINEERING',
    teamLabel: TEAM_LABELS.AEGIS_ENGINEERING,
    route: `${TEAM_ROUTE_PREFIXES.AEGIS_ENGINEERING}?member=aegis-dir-11`,
  },
  {
    id: 'aegis-dir-12',
    name: '@Lamport',
    roleTitle: 'Director of Cross-Repo Synchronization',
    departmentName: 'Cross-Repo Sync',
    team: 'AEGIS_ENGINEERING',
    teamLabel: TEAM_LABELS.AEGIS_ENGINEERING,
    route: `${TEAM_ROUTE_PREFIXES.AEGIS_ENGINEERING}?member=aegis-dir-12`,
  },
];
