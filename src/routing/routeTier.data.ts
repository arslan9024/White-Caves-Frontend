import type { RouteTierEntry } from './routeTier.types';

export const ROUTE_TIER_MANIFEST: readonly RouteTierEntry[] = [
  // PUBLIC -> White-Caves-Web
  {
    path: '/about',
    classification: 'PUBLIC',
    targetApp: 'white-caves-web',
    description: 'Public company overview',
  },
  {
    path: '/careers',
    classification: 'PUBLIC',
    targetApp: 'white-caves-web',
    description: 'Public careers & openings',
  },
  {
    path: '/communities',
    classification: 'PUBLIC',
    targetApp: 'white-caves-web',
    description: 'Public Dubai communities',
  },
  {
    path: '/contact',
    classification: 'PUBLIC',
    targetApp: 'white-caves-web',
    description: 'Public contact page',
  },
  {
    path: '/off-plan',
    classification: 'PUBLIC',
    targetApp: 'white-caves-web',
    description: 'Public off-plan listings',
  },
  {
    path: '/properties',
    classification: 'PUBLIC',
    targetApp: 'white-caves-web',
    description: 'Public property listings',
  },
  {
    path: '/rent',
    classification: 'PUBLIC',
    targetApp: 'white-caves-web',
    description: 'Public rental listings',
  },
  {
    path: '/services',
    classification: 'PUBLIC',
    targetApp: 'white-caves-web',
    description: 'Public services overview',
  },

  // INTERNAL -> White-Caves-Frontend
  {
    path: '/dashboard',
    classification: 'INTERNAL',
    targetApp: 'white-caves-frontend',
    description: 'Staff CRM dashboard',
  },
  {
    path: '/employee/workspace',
    classification: 'INTERNAL',
    targetApp: 'white-caves-frontend',
    description: 'Employee workspace',
  },
  {
    path: '/captain',
    classification: 'INTERNAL',
    targetApp: 'white-caves-frontend',
    description: 'Captain portal',
  },
  {
    path: '/sales',
    classification: 'INTERNAL',
    targetApp: 'white-caves-frontend',
    description: 'Internal sales portal',
  },
  {
    path: '/marketing',
    classification: 'INTERNAL',
    targetApp: 'white-caves-frontend',
    description: 'Internal marketing portal',
  },
  {
    path: '/documents',
    classification: 'INTERNAL',
    targetApp: 'white-caves-frontend',
    description: 'Internal documents & DMS',
  },
  {
    path: '/nadia',
    classification: 'INTERNAL',
    targetApp: 'white-caves-frontend',
    description: 'Nadia AI assistant',
  },
  {
    path: '/linda',
    classification: 'INTERNAL',
    targetApp: 'white-caves-frontend',
    description: 'Linda AI assistant',
  },

  // CONFIDENTIAL -> MD-01 Only (White-Caves-Frontend)
  {
    path: '/md/aicc-sanctum',
    classification: 'CONFIDENTIAL',
    targetApp: 'white-caves-frontend',
    mdOnly: true,
    description: 'AICC-Sanctum (MD-01 only)',
  },
  {
    path: '/md/command-center',
    classification: 'CONFIDENTIAL',
    targetApp: 'white-caves-frontend',
    mdOnly: true,
    description: 'MD Command Center',
  },
  {
    path: '/owner/goals/argentina',
    classification: 'CONFIDENTIAL',
    targetApp: 'white-caves-frontend',
    mdOnly: true,
    description: 'Owner strategic goals',
  },
  {
    path: '/dashboard/server-status',
    classification: 'CONFIDENTIAL',
    targetApp: 'white-caves-frontend',
    mdOnly: true,
    description: 'System & fleet telemetry',
  },
  {
    path: '/server-status',
    classification: 'CONFIDENTIAL',
    targetApp: 'white-caves-frontend',
    mdOnly: true,
    description: 'System & fleet telemetry (legacy redirect)',
  },
  {
    path: '/dashboard/architecture-tree',
    classification: 'CONFIDENTIAL',
    targetApp: 'white-caves-frontend',
    mdOnly: true,
    description: 'System architecture tree',
  },
] as const;
