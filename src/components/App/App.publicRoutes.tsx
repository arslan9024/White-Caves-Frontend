import { type ReactNode } from 'react';
import {
  GoalsGalleryPage,
  SystemHealthPage,
  LoginSecurityPage,
  GovernanceDashboard,
  AIIntelligencePage,
  UAEPassSuccessPage,
  SignContractPage,
  ValuationPage,
  MarketIntelligencePage,
} from './App.pages';
import { HubRootRoute } from './HubRootRoute';

export const ownerCrmRedirectRoutes: Array<{ path: string; to: string }> = [
  { path: '/owner/crm', to: '/crm?tab=overview&cockpit=md' },
  { path: '/owner/crm/leads', to: '/crm?tab=leads&cockpit=md' },
  { path: '/owner/crm/properties', to: '/crm?tab=properties&cockpit=md' },
  { path: '/owner/crm/agents', to: '/crm?tab=agents&cockpit=md' },
  { path: '/aicc-sanctum', to: '/crm?tab=aicc-sanctum&cockpit=md' },
  { path: '/white-caves-hq', to: '/crm?tab=white-caves-hq&cockpit=md' },
];

export const ownerUtilityRoutes: Array<{
  path: string;
  section: string;
  page: ReactNode;
  allowedRoles: string[];
}> = [
  {
    path: '/owner/system-health',
    section: 'System Health',
    page: <SystemHealthPage />,
    allowedRoles: ['owner'],
  },
  {
    path: '/owner/login-security',
    section: 'Login Security',
    page: <LoginSecurityPage />,
    allowedRoles: ['owner', 'admin'],
  },
  {
    path: '/owner/governance',
    section: 'Governance Dashboard',
    page: <GovernanceDashboard />,
    allowedRoles: ['owner'],
  },
];

export const publicRoutes: Array<{ path: string; section: string; page: ReactNode }> = [
  { path: '/', section: 'Home', page: <HubRootRoute /> },
  { path: '/goals', section: 'Goals Gallery', page: <GoalsGalleryPage /> },
  {
    path: '/ai-intelligence',
    section: 'AI Intelligence',
    page: <AIIntelligencePage />,
  },
  {
    path: '/valuation',
    section: 'Property Valuation',
    page: <ValuationPage />,
  },
  {
    path: '/market',
    section: 'Market Intelligence',
    page: <MarketIntelligencePage />,
  },
  {
    path: '/auth/uaepass-success',
    section: 'UAE Pass',
    page: <UAEPassSuccessPage />,
  },
  {
    path: '/sign/:token',
    section: 'Contract Signing',
    page: <SignContractPage />,
  },
];
