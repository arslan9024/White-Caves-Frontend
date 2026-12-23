import { type ReactNode, useEffect } from 'react';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../store/store';
import { selectSessionUser } from '../../store/selectors/sessionSelectors';
import {
  HUB_ORIGIN,
  resolvePortalFromHost,
  resolvePostLoginDestination,
} from '../../utils/routing/subdomainRole.fp';
import { WelcomePortalHubPage } from '../../pages/WelcomePortalHubPage';
import { HomePage } from './App.pages';
import { GoalsGalleryPage } from './App.pages';
import { MortgageCalculatorPage } from './App.pages';
import { DLDFeesPage } from './App.pages';
import { TitleDeedRegistrationPage } from './App.pages';
import { FavoriteListingsPage } from './App.pages';
import { SavedSearchesPage } from './App.pages';
import { PricingToolsPage } from './App.pages';
import { RentalManagementPage } from './App.pages';
import { LandlordPortalPage } from './App.pages';
import { TenantPortalPage } from './App.pages';
import { BuyerPortalPage } from './App.pages';
import { SellerPortalPage } from './App.pages';
import { TenantScreeningPage } from './App.pages';
import { ContractManagementPage } from './App.pages';
import { SalesPipelinePage } from './App.pages';
import { LeasingAcquisition } from './App.pages';
import { LeasingOperationsHub } from './App.pages';
import { ViewingsPage } from './App.pages';
import { LeadDedupeReviewPage } from './App.pages';
import { SystemHealthPage } from './App.pages';
import { LoginSecurityPage } from './App.pages';
import { WhatsAppDashboardPage } from './App.pages';
import { WhatsAppChatbotPage } from './App.pages';
import { WhatsAppAnalyticsPage } from './App.pages';
import { WhatsAppSettingsPage } from './App.pages';
import { GovernanceDashboard } from './App.pages';
import { AIIntelligencePage } from './App.pages';
import { UAEPassSuccessPage } from './App.pages';
import { SignContractPage } from './App.pages';
import { ValuationPage } from './App.pages';
import { MarketIntelligencePage } from './App.pages';
export const portalRoutes: Array<{
  path: string;
  section: string;
  portalType: 'landlord' | 'tenant' | 'buyer' | 'seller';
  page: ReactNode;
  allowedRoles: string[];
}> = [
  {
    path: '/landlord-portal',
    section: 'Landlord Portal',
    portalType: 'landlord',
    page: <LandlordPortalPage />,
    allowedRoles: ['landlord', 'owner', 'admin', 'managing_director'],
  },
  {
    path: '/landlord/portfolio',
    section: 'Landlord Portal',
    portalType: 'landlord',
    page: <LandlordPortalPage />,
    allowedRoles: ['landlord', 'owner', 'admin', 'managing_director'],
  },
  {
    path: '/tenant-portal',
    section: 'Tenant Portal',
    portalType: 'tenant',
    page: <TenantPortalPage />,
    allowedRoles: ['tenant', 'owner', 'admin', 'managing_director'],
  },
  {
    path: '/tenant/lease',
    section: 'Tenant Portal',
    portalType: 'tenant',
    page: <TenantPortalPage />,
    allowedRoles: ['tenant', 'owner', 'admin', 'managing_director'],
  },
  {
    path: '/buyer-portal',
    section: 'Buyer Portal',
    portalType: 'buyer',
    page: <BuyerPortalPage />,
    allowedRoles: ['buyer'],
  },
  {
    path: '/seller-portal',
    section: 'Seller Portal',
    portalType: 'seller',
    page: <SellerPortalPage />,
    allowedRoles: ['seller'],
  },
];
export const ownerWhatsAppRoutes: Array<{ path: string; section: string; page: ReactNode }> = [
  { path: '/owner/whatsapp', section: 'WhatsApp', page: <WhatsAppDashboardPage /> },
  {
    path: '/owner/whatsapp/chatbot',
    section: 'WhatsApp Chatbot',
    page: <WhatsAppChatbotPage />,
  },
  {
    path: '/owner/whatsapp/analytics',
    section: 'WhatsApp Analytics',
    page: <WhatsAppAnalyticsPage />,
  },
  {
    path: '/owner/whatsapp/settings',
    section: 'WhatsApp Settings',
    page: <WhatsAppSettingsPage />,
  },
];
export const roleSpecificAppRoutes: Array<{
  path: string;
  section: string;
  page: ReactNode;
  allowedRoles: string[];
}> = [
  {
    path: '/buyer/mortgage-calculator',
    section: 'Mortgage Calculator',
    page: <MortgageCalculatorPage />,
    allowedRoles: ['buyer'],
  },
  {
    path: '/buyer/dld-fees',
    section: 'DLD Fees',
    page: <DLDFeesPage />,
    allowedRoles: ['buyer'],
  },
  {
    path: '/buyer/title-deed-registration',
    section: 'Title Deed Registration',
    page: <TitleDeedRegistrationPage />,
    allowedRoles: ['buyer'],
  },
  {
    path: '/buyer/favorites',
    section: 'Favorite Listings',
    page: <FavoriteListingsPage />,
    allowedRoles: ['buyer'],
  },
  {
    path: '/buyer/saved-searches',
    section: 'Saved Searches',
    page: <SavedSearchesPage />,
    allowedRoles: ['buyer'],
  },
  {
    path: '/seller/pricing-tools',
    section: 'Pricing Tools',
    page: <PricingToolsPage />,
    allowedRoles: ['seller'],
  },
  {
    path: '/landlord/rental-management',
    section: 'Rental Management',
    page: <RentalManagementPage />,
    allowedRoles: ['landlord'],
  },
  {
    path: '/leasing-agent/tenant-screening',
    section: 'Tenant Screening',
    page: <TenantScreeningPage />,
    allowedRoles: ['leasing-agent'],
  },
  {
    path: '/leasing-agent/contracts',
    section: 'Contracts',
    page: <ContractManagementPage />,
    allowedRoles: ['leasing-agent'],
  },
  {
    path: '/leasing-acquisition',
    section: 'Leasing Acquisition',
    page: <LeasingAcquisition />,
    allowedRoles: [
      'leasing-agent',
      'agent',
      'broker',
      'staff',
      'manager',
      'owner',
      'admin',
      'managing_director',
    ],
  },
  {
    path: '/employee/workspace',
    section: 'Employee Leasing Workspace',
    page: <LeasingAcquisition />,
    allowedRoles: [
      'leasing-agent',
      'agent',
      'broker',
      'staff',
      'manager',
      'owner',
      'admin',
      'managing_director',
    ],
  },
  {
    path: '/leasing-ops',
    section: 'Leasing Operations Hub',
    page: <LeasingOperationsHub />,
    allowedRoles: [
      'leasing-agent',
      'agent',
      'broker',
      'staff',
      'manager',
      'owner',
      'admin',
      'managing_director',
    ],
  },
  {
    path: '/secondary-sales-agent/sales-pipeline',
    section: 'Sales Pipeline',
    page: <SalesPipelinePage />,
    allowedRoles: ['secondary-sales-agent'],
  },
  {
    path: '/crm/viewings',
    section: 'Viewings',
    page: <ViewingsPage />,
    allowedRoles: ['leasing-agent', 'secondary-sales-agent', 'owner', 'admin'],
  },
  {
    path: '/crm/leads/dedupe',
    section: 'Lead Deduplication',
    page: <LeadDedupeReviewPage />,
    allowedRoles: ['owner', 'admin', 'manager', 'managing_director'],
  },
];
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
export const HubRootRoute: React.FC = () => {
  const navigate = useNavigate();
  const user = useAppSelector(selectSessionUser);
  const isAuthLoading = useAppSelector(state => state.user.isLoading);
  const portal = resolvePortalFromHost();

  useEffect(() => {
    if (portal !== 'hub' || isAuthLoading || !user) return;
    const roles = Array.isArray((user as { roles?: string[] }).roles)
      ? ((user as { roles?: string[] }).roles as string[])
      : user.role
        ? [user.role]
        : [];
    const dest = resolvePostLoginDestination({
      userRoles: roles,
      defaultRole: user.role ?? null,
    });
    if (dest === HUB_ORIGIN) {
      navigate('/dashboard', { replace: true });
      return;
    }
    if (typeof window !== 'undefined' && window.location.origin !== dest) {
      window.location.replace(dest);
    }
  }, [portal, isAuthLoading, user, navigate]);

  if (portal === 'hub' && !user) {
    return <WelcomePortalHubPage />;
  }
  return <HomePage />;
};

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
