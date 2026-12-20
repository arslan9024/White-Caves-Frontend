export interface AegisDirectorOntology {
  readonly object: string;
  readonly actor: string;
  readonly action: string;
}

export interface AegisDirectorTask {
  readonly id: string;
  readonly title: string;
  readonly gate: string;
  readonly status: 'ACTIVE' | 'VERIFIED';
}

export interface AegisDirectorProfile {
  readonly id: string;
  readonly name: string;
  readonly roleTitle: string;
  readonly departmentName: string;
  readonly subagentCount: number;
  readonly ontology: AegisDirectorOntology;
  readonly liveWorkings: string;
  readonly tasks: readonly AegisDirectorTask[];
}

export const AEGIS_COMMAND_BACK_ROUTE = '/dashboard';
const AEGIS_SQUAD_SIZE_PER_DIRECTOR = 9;

export const AEGIS_DIRECTOR_PROFILES: readonly AegisDirectorProfile[] = [
  {
    id: 'aegis-dir-01',
    name: '@Turing',
    roleTitle: 'Director of Architecture & Multi-Agent Orchestration',
    departmentName: 'Architecture',
    subagentCount: AEGIS_SQUAD_SIZE_PER_DIRECTOR,
    ontology: {
      object: 'Monorepo Sovereign Architecture & DAG Orchestration',
      actor: '@Turing (aegis-dir-01)',
      action: 'Coordinate 12 Directors & 108 Engineering Subagents under AEG-042/058',
    },
    liveWorkings: 'Orchestrating AEGIS V6.0 cross-repo gates and parallel execution waves.',
    tasks: [
      {
        id: 'AEG-T01',
        title: 'Enforce 1-12-108 Sovereign Mesh Topology',
        gate: 'aegis:health',
        status: 'VERIFIED',
      },
      {
        id: 'AEG-T02',
        title: 'Audit cross-repo orchestration contracts',
        gate: 'aegis:gates',
        status: 'ACTIVE',
      },
    ],
  },
  {
    id: 'aegis-dir-02',
    name: '@Hejlsberg',
    roleTitle: 'Director of TypeScript & Static Type Safety',
    departmentName: 'TypeScript/Typecheck',
    subagentCount: AEGIS_SQUAD_SIZE_PER_DIRECTOR,
    ontology: {
      object: 'Strict TypeScript AST & Shared DTO Contracts',
      actor: '@Hejlsberg (aegis-dir-02)',
      action: 'Enforce strict TypeScript safety & atomic typecheck-first gate',
    },
    liveWorkings: 'Monitoring strict TypeScript compilation across Frontend, Server, and Web.',
    tasks: [
      {
        id: 'AEG-H01',
        title: 'Maintain 0-error npm run typecheck baseline',
        gate: 'AEG-047',
        status: 'VERIFIED',
      },
      {
        id: 'AEG-H02',
        title: 'Verify shared/contracts strict DTO alignment',
        gate: 'typecheck',
        status: 'ACTIVE',
      },
    ],
  },
  {
    id: 'aegis-dir-03',
    name: '@Beck',
    roleTitle: 'Director of Automated Testing & Vitest Verification',
    departmentName: 'Testing/Vitest',
    subagentCount: AEGIS_SQUAD_SIZE_PER_DIRECTOR,
    ontology: {
      object: 'Unit, Integration & Regression Test Suites',
      actor: '@Beck (aegis-dir-03)',
      action: 'Execute sub-2s targeted Vitest suites & eliminate flaky tests',
    },
    liveWorkings: 'Running targeted Vitest verification gates on every touched module.',
    tasks: [
      {
        id: 'AEG-B01',
        title: 'Keep targeted Vitest execution under 2s',
        gate: 'TURING-LAW-000',
        status: 'VERIFIED',
      },
      {
        id: 'AEG-B02',
        title: 'Validate TeamMemberSearch & Command drawers',
        gate: 'vitest',
        status: 'ACTIVE',
      },
    ],
  },
  {
    id: 'aegis-dir-04',
    name: '@Diffie',
    roleTitle: 'Director of Security & Verification Gates',
    departmentName: 'Security/Gates',
    subagentCount: AEGIS_SQUAD_SIZE_PER_DIRECTOR,
    ontology: {
      object: 'RBAC, Fail-Closed Allowlists & Secrets Vault',
      actor: '@Diffie (aegis-dir-04)',
      action: 'Enforce AEG-051 classification headers & zero secret leakage',
    },
    liveWorkings: 'Auditing verification-gates, roster separation, and hardcoded-value scanners.',
    tasks: [
      {
        id: 'AEG-D01',
        title: 'Enforce check-roster-separation.ts gate',
        gate: 'AEG-058',
        status: 'VERIFIED',
      },
      {
        id: 'AEG-D02',
        title: 'Expand check-hardcoded-values.ts coverage',
        gate: 'aegis:gates',
        status: 'ACTIVE',
      },
    ],
  },
  {
    id: 'aegis-dir-05',
    name: '@Knuth',
    roleTitle: 'Director of Deduplication & Algorithmic Optimization',
    departmentName: 'Deduplication/Optimization',
    subagentCount: AEGIS_SQUAD_SIZE_PER_DIRECTOR,
    ontology: {
      object: 'Codebase Deduplication & Runtime Complexity',
      actor: '@Knuth (aegis-dir-05)',
      action: 'Eliminate duplicate logic & optimize hot-path queries and renders',
    },
    liveWorkings: 'Scanning for duplicated constants and redundant state computations.',
    tasks: [
      {
        id: 'AEG-K01',
        title: 'Run aegis-engine dedup audit',
        gate: 'aegis:dedup',
        status: 'VERIFIED',
      },
    ],
  },
  {
    id: 'aegis-dir-06',
    name: '@Dijkstra',
    roleTitle: 'Director of 12-Way Wilkes Architecture & File Limits',
    departmentName: '12-Way Refactoring',
    subagentCount: AEGIS_SQUAD_SIZE_PER_DIRECTOR,
    ontology: {
      object: '12-Way Single-Purpose Modules (<350 Lines)',
      actor: '@Dijkstra (aegis-dir-06)',
      action: 'Enforce strict FP/OOP separation & <350-line file ceiling',
    },
    liveWorkings: 'Auditing all non-test source files against AEG-042 12-Way decomposition.',
    tasks: [
      {
        id: 'AEG-J01',
        title: 'Enforce check-12-way-and-file-limits.ts',
        gate: 'aegis:limits',
        status: 'VERIFIED',
      },
    ],
  },
  {
    id: 'aegis-dir-07',
    name: '@Codd',
    roleTitle: 'Director of Backend Services & Prisma Schema',
    departmentName: 'Backend/Prisma',
    subagentCount: AEGIS_SQUAD_SIZE_PER_DIRECTOR,
    ontology: {
      object: 'White-Caves-Server Prisma Schema & Express Services',
      actor: '@Codd (aegis-dir-07)',
      action: 'Maintain Prisma SSOT, SanctumAgentNode integrity & API contracts',
    },
    liveWorkings: 'Guarding Prisma schema SSOT and SanctumAgentRunner service boundaries.',
    tasks: [
      {
        id: 'AEG-C01',
        title: 'Verify SanctumAgentNode SSOT cleanliness',
        gate: 'AEG-058',
        status: 'VERIFIED',
      },
    ],
  },
  {
    id: 'aegis-dir-08',
    name: '@Kay',
    roleTitle: 'Director of Frontend CRM & React Architecture',
    departmentName: 'Frontend/React',
    subagentCount: AEGIS_SQUAD_SIZE_PER_DIRECTOR,
    ontology: {
      object: 'White-Caves-Frontend CRM & Context Triad',
      actor: '@Kay (aegis-dir-08)',
      action: 'Enforce Theme/Language/Currency triad & zero inline styles',
    },
    liveWorkings: 'Overseeing TopNavbar TeamMemberSearch and Sanctum/AEGIS detail drawers.',
    tasks: [
      {
        id: 'AEG-Y01',
        title: 'Wire /dashboard/aicc-sanctum & /dashboard/aegis-command',
        gate: 'AEG-042',
        status: 'ACTIVE',
      },
    ],
  },
  {
    id: 'aegis-dir-09',
    name: '@BernersLee',
    roleTitle: 'Director of Next.js Web Portal & SEO',
    departmentName: 'Next.js/Web',
    subagentCount: AEGIS_SQUAD_SIZE_PER_DIRECTOR,
    ontology: {
      object: 'White-Caves-Web Public Portal & Structured SEO',
      actor: '@BernersLee (aegis-dir-09)',
      action: 'Keep public SEO pages & /careers synchronized with DMS openings',
    },
    liveWorkings: 'Monitoring Next.js SSR routes and public property portal metadata.',
    tasks: [
      {
        id: 'AEG-W01',
        title: 'Synchronize public /careers with DMS open positions',
        gate: 'TURING-SYNC-016',
        status: 'VERIFIED',
      },
    ],
  },
  {
    id: 'aegis-dir-10',
    name: '@Wozniak',
    roleTitle: 'Director of Cross-Platform Mobile Engineering',
    departmentName: 'Mobile',
    subagentCount: AEGIS_SQUAD_SIZE_PER_DIRECTOR,
    ontology: {
      object: 'White-Caves Mobile App & Hardware Integrations',
      actor: '@Wozniak (aegis-dir-10)',
      action: 'Maintain mobile build parity & fail-fast hardware telemetry',
    },
    liveWorkings: 'Tracking mobile workspace health on canonical port 8081.',
    tasks: [
      {
        id: 'AEG-M01',
        title: 'Verify shared contract compatibility on mobile',
        gate: 'TURING-SSOT-021',
        status: 'VERIFIED',
      },
    ],
  },
  {
    id: 'aegis-dir-11',
    name: '@Shannon',
    roleTitle: 'Director of Knowledge & Learning Systems',
    departmentName: 'Knowledge/Learning',
    subagentCount: AEGIS_SQUAD_SIZE_PER_DIRECTOR,
    ontology: {
      object: 'AEGIS Knowledge Graph & Learning Loop',
      actor: '@Shannon (aegis-dir-11)',
      action: 'Persist verified engineering patterns in Aegis-Sterling/.agents/',
    },
    liveWorkings: 'Indexing resolved engineering patterns and SSOT roster checksums.',
    tasks: [
      {
        id: 'AEG-S01',
        title: 'Keep Aegis-Sterling/.agents/ canonical',
        gate: 'TURING-ROOT-007',
        status: 'VERIFIED',
      },
    ],
  },
  {
    id: 'aegis-dir-12',
    name: '@Lamport',
    roleTitle: 'Director of Cross-Repo Synchronization',
    departmentName: 'Cross-Repo Sync',
    subagentCount: AEGIS_SQUAD_SIZE_PER_DIRECTOR,
    ontology: {
      object: 'Multi-Repo State Consistency & Lockstep Releases',
      actor: '@Lamport (aegis-dir-12)',
      action: 'Synchronize Server, Frontend, Web & Aegis-Sterling in one wave',
    },
    liveWorkings: 'Verifying lockstep git state and root aegis:gates across all repos.',
    tasks: [
      {
        id: 'AEG-L01',
        title: 'Enforce TURING-ECOSYSTEM-SYNC-016 across repos',
        gate: 'aegis:gates',
        status: 'VERIFIED',
      },
    ],
  },
];
