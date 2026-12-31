import { Suspense } from 'react';
import { CANONICAL_SUPERUSER_ROLE } from '../../utils/superUserAccess';
import { RouteTierGuard } from '../../routing/RouteTierGuard';
import { Inbox2Page } from '../../features/inbox2/Inbox2Page';
import { Inbox3Page } from '../../features/inbox3/Inbox3Page';
import { WhatsAppFleetPage } from '../../features/whatsapp/WhatsAppFleetPage';
import { WhatsAppFleetControlPlaneRoute } from '../../pages/WhatsAppFleetControlPlaneRoute';
import { Routes, Route, Navigate } from 'react-router-dom';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { UnifiedWorkspaceLayout } from '../../layouts/UnifiedWorkspaceLayout';
import SuspenseLoader from '../../components/common/SuspenseLoader';
import RouteErrorBoundary from '../../components/RouteErrorBoundary';
import { BackendStatusBanner } from '../../components/shared/BackendStatusBanner/BackendStatusBanner';
import HenryDriveCallback from '../../pages/crm/HenryDriveCallback';
import { CustomCursor } from '../../components/motion/CustomCursor';
import React from 'react';
import { UniversalComponents } from './App.pages';
import { RoleGateway } from './App.pages';
import { PendingApprovalPage } from './App.pages';
import { SignInPage } from './App.pages';
import { ServerStatusPage } from './App.pages';
import { ArchitectureTreePage } from '../../pages/dashboard/architecture-tree/ArchitectureTreePage';
import { BuildStatusBadge } from '../BuildStatusBadge';
import { LindaWhatsAppCRMPage } from './App.pages';
import { ModernDashboardPage } from './App.pages';
import { NadiaPage } from './App.pages';
import { ArgentinaGoalPage } from './App.pages';
import { NotFoundPage } from './App.pages';
import { PWAInstallPrompt } from './App.pages';
import { DesignSystemTest } from './App.pages';
import { BiometricPrompt } from './App.pages';
import { WebVitalsTracker } from './App.pages';
import { ProtectedRoute } from './ProtectedRoute';
import { DashboardEntryRoute } from './DashboardEntryRoute';
import { LocationKeyWrapper } from './LocationKeyWrapper';
import { FounderRedirectGuard } from './FounderRedirectGuard';
import { LEGACY_DASHBOARD_REDIRECT_ROUTES } from './App.redirects.data';
import { LEGACY_OWNER_REDIRECT_ROUTES } from './App.redirects.data';
import { useAppRuntime } from './App.logic';
import { useSubdomainIngress } from '../../hooks/useSubdomainIngress';
import { createRouteRenderers } from './App.routeViews';
import { portalRoutes } from './App.routes';
import { ownerWhatsAppRoutes } from './App.routes';
import { roleSpecificAppRoutes } from './App.routes';
import { ownerCrmRedirectRoutes } from './App.routes';
import { ownerUtilityRoutes } from './App.routes';
import { publicRoutes } from './App.routes';
import { LegacyOntologyRedirect, renderOntologyRoutes } from '../../routing/OntologyRouter';
import { AppProviders } from './AppProviders';
import { renderMdSovereignRoutes } from './App.sovereignRoutes';
export function AppView() {
  const { user, consentGranted, handleRoleSelect } = useAppRuntime();
  useSubdomainIngress();
  const {
    renderProtectedAppPage,
    renderPublicPage,
    renderSignedInPage,
    renderGuestOnlyPage,
    renderProtectedPortalPage,
    renderProtectedTopNavPage,
    renderProtectedRedirect,
  } = createRouteRenderers(user);
  const whatsappFleetElement = renderProtectedTopNavPage(<WhatsAppFleetPage />, 'WhatsApp Fleet', [
    CANONICAL_SUPERUSER_ROLE,
    'owner',
    'managing_director',
    'founder',
    'ceo',
    'admin',
  ]);
  const whatsappFleetControlPlaneElement = renderProtectedTopNavPage(
    <WhatsAppFleetControlPlaneRoute />,
    'WhatsApp Fleet Control Plane',
    [CANONICAL_SUPERUSER_ROLE, 'owner', 'managing_director', 'founder', 'ceo', 'admin']
  );

  return (
    <AppProviders>
      <BackendStatusBanner />
      <CustomCursor />
      <FounderRedirectGuard />
      <RouteTierGuard userRole={user?.role} />
      {/* Accessibility: skip-to-content link (WCAG 2.1 Level A) */}
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      {consentGranted && <SpeedInsights />}
      <Suspense fallback={null}>
        <WebVitalsTracker />
      </Suspense>
      <Suspense fallback={null}>
        <UniversalComponents />
      </Suspense>
      {/* Phase 10 — PWA install banner (loads after idle) */}
      <Suspense fallback={null}>
        <PWAInstallPrompt />
      </Suspense>
      {user && (
        <Suspense fallback={null}>
          <BiometricPrompt onClose={() => {}} />
        </Suspense>
      )}
      <main id="main-content" role="main">
        <LocationKeyWrapper>
          <LegacyOntologyRedirect />
          <Routes>
            {renderOntologyRoutes()}
            <Route
              path="/henry-drive-callback"
              element={
                <RouteErrorBoundary>
                  <HenryDriveCallback />
                </RouteErrorBoundary>
              }
            />
            {publicRoutes.map(route => (
              <Route
                key={`public-${route.path}`}
                path={route.path}
                element={renderPublicPage(route.page, route.section)}
              />
            ))}
            <Route path="/signin" element={renderGuestOnlyPage(<SignInPage />, 'Sign In')} />
            <Route path="/signup" element={renderGuestOnlyPage(<SignInPage />, 'Sign Up')} />
            <Route path="/login" element={<Navigate to="/signin" replace />} />
            <Route path="/auth/signin" element={<Navigate to="/signin" replace />} />
            <Route path="/forgot-password" element={<Navigate to="/" replace />} />
            <Route path="/reset-password" element={<Navigate to="/" replace />} />
            <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />
            <Route
              path="/select-role"
              element={renderSignedInPage(
                <RoleGateway user={user ?? {}} onRoleSelect={handleRoleSelect} />,
                'Role Selection'
              )}
            />
            <Route
              path="/pending-approval"
              element={renderSignedInPage(<PendingApprovalPage />, 'Pending Approval')}
            />
            <Route
              path="/status"
              element={renderProtectedAppPage(<ServerStatusPage />, 'Server Status', [
                CANONICAL_SUPERUSER_ROLE,
              ])}
            />
            {import.meta.env.DEV && (
              <>
                <Route
                  path="/dashboard/server-status/tui-console/tui-campaigns/whatsapp-fleet"
                  element={<Navigate to="/aicc-sanctum/linda/whatsapp-fleet" replace />}
                />
                <Route
                  path="/dashboard/server-status/whatsapp-fleet"
                  element={<Navigate to="/aicc-sanctum/linda/whatsapp-fleet" replace />}
                />
                <Route
                  path="/dashboard/server-status/leads"
                  element={renderProtectedTopNavPage(
                    <ServerStatusPage />,
                    'Server Status — Leads',
                    [CANONICAL_SUPERUSER_ROLE]
                  )}
                />
                <Route
                  path="/dashboard/server-status/whatsapp-fleet/control-plane"
                  element={whatsappFleetControlPlaneElement}
                />
                <Route
                  path="/dashboard/server-status/objects"
                  element={<Navigate to="/dashboard/server-status/ontology/objects" replace />}
                />
                <Route path="/dashboard/server-status/*" element={<ServerStatusPage />} />
                <Route
                  path="/server-status/*"
                  element={<Navigate to="/dashboard/server-status" replace />}
                />
                <Route
                  path="/status-server"
                  element={<Navigate to="/dashboard/server-status" replace />}
                />
              </>
            )}

            <Route path="/dashboard/architecture-tree" element={<ArchitectureTreePage />} />

            {/* ==================== INBOX2 WHATSAPP WEB CLONE ==================== */}
            <Route
              path="/dashboard/inbox2"
              element={
                <ProtectedRoute
                  allowedRoles={['owner', 'managing_director', 'founder', 'ceo', 'admin', 'agent']}
                >
                  <RouteErrorBoundary section="Inbox2 WhatsApp Web">
                    <Suspense fallback={<SuspenseLoader />}>
                      <Inbox2Page />
                    </Suspense>
                  </RouteErrorBoundary>
                </ProtectedRoute>
              }
            />
            {/* ==================== INBOX3 PURE 2-PANE WHATSAPP WEB ==================== */}
            <Route
              path="/dashboard/inbox3"
              element={
                <ProtectedRoute
                  allowedRoles={['owner', 'managing_director', 'founder', 'ceo', 'admin', 'agent']}
                >
                  <RouteErrorBoundary section="Inbox3 WhatsApp Web">
                    <Suspense fallback={<SuspenseLoader />}>
                      <Inbox3Page />
                    </Suspense>
                  </RouteErrorBoundary>
                </ProtectedRoute>
              }
            />

            {/* ==================== AICC-SANCTUM & AEGIS-COMMAND (MD SOVEREIGN GATES) ==================== */}
            {renderMdSovereignRoutes()}

            {/* ==================== EXECUTIVE DASHBOARDS ==================== */}
            {/* Previous dashboard preserved at /dashboard2 and /crm */}
            <Route
              path="/dashboard2/*"
              element={
                <ProtectedRoute>
                  <DashboardEntryRoute />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard2"
              element={
                <ProtectedRoute>
                  <DashboardEntryRoute />
                </ProtectedRoute>
              }
            />
            <Route path="/crm/*" element={<Navigate to="/dashboard" replace />} />
            <Route path="/crm" element={<Navigate to="/dashboard" replace />} />

            {/* NEW Blank Step-by-Step Modern Dashboard at /dashboard */}
            <Route
              path="/dashboard/*"
              element={
                <ProtectedRoute>
                  <Suspense fallback={<SuspenseLoader />}>
                    <ModernDashboardPage />
                  </Suspense>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Suspense fallback={<SuspenseLoader />}>
                    <ModernDashboardPage />
                  </Suspense>
                </ProtectedRoute>
              }
            />

            {/* ==================== ROLE-SPECIFIC SUB-PAGES ==================== */}
            {roleSpecificAppRoutes.map(route => (
              <Route
                key={`role-specific-${route.path}`}
                path={route.path}
                element={renderProtectedAppPage(route.page, route.section, route.allowedRoles)}
              />
            ))}

            {/* ==================== PORTAL ROUTES (Phase 2) ==================== */}
            {portalRoutes.map(route => (
              <Route
                key={`portal-${route.path}`}
                path={route.path}
                element={renderProtectedPortalPage(
                  route.page,
                  route.section,
                  route.portalType,
                  route.allowedRoles
                )}
              />
            ))}

            {/* ==================== ALL DASHBOARD & LEGACY OWNER REDIRECTS ==================== */}
            {[...LEGACY_DASHBOARD_REDIRECT_ROUTES, ...LEGACY_OWNER_REDIRECT_ROUTES].map(route => (
              <Route
                key={`legacy-redirect-${route.path}`}
                path={route.path}
                element={<Navigate to={route.to} replace />}
              />
            ))}
            {ownerUtilityRoutes.map(route => (
              <Route
                key={`owner-utility-${route.path}`}
                path={route.path}
                element={renderProtectedAppPage(route.page, route.section, route.allowedRoles)}
              />
            ))}
            {ownerWhatsAppRoutes.map(route => (
              <Route
                key={`owner-whatsapp-${route.path}`}
                path={route.path}
                element={renderProtectedAppPage(route.page, route.section, ['owner'])}
              />
            ))}

            {/* ==================== CRM MANAGEMENT ROUTES ==================== */}
            {ownerCrmRedirectRoutes.map(route => (
              <Route
                key={`owner-crm-${route.path}`}
                path={route.path}
                element={renderProtectedRedirect(route.to, ['owner'])}
              />
            ))}

            {/* Personal Goals */}
            <Route
              path="/owner/goals/argentina"
              element={renderProtectedAppPage(<ArgentinaGoalPage />, 'Argentina Goal', ['owner'])}
            />

            {/* Nadia AI CRM — WhatsApp Business API Dashboard */}
            <Route path="/nadia" element={renderProtectedAppPage(<NadiaPage />, 'Nadia AI')} />

            {/* Linda AI Employee & WhatsApp Fleet (MD-only under /aicc-sanctum/linda) */}
            <Route
              path="/aicc-sanctum/linda"
              element={renderProtectedTopNavPage(<LindaWhatsAppCRMPage />, 'AI Linda Operations', [
                CANONICAL_SUPERUSER_ROLE,
              ])}
            />
            <Route
              path="/aicc-sanctum/linda/whatsapp-fleet"
              element={whatsappFleetElement}
            />
            <Route path="/linda" element={<Navigate to="/aicc-sanctum/linda" replace />} />

            {/* ==================== OTHER ROUTES ==================== */}
            {import.meta.env.DEV && (
              <Route
                path="/design-system"
                element={renderPublicPage(<DesignSystemTest />, 'Design System')}
              />
            )}
            <Route path="*" element={renderPublicPage(<NotFoundPage />, 'Not Found')} />
          </Routes>
        </LocationKeyWrapper>
      </main>
      <BuildStatusBadge />
    </AppProviders>
  );
}
