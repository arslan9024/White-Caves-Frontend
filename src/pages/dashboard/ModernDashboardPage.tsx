// FILE: src/pages/dashboard/ModernDashboardPage.tsx
/**
 * White Caves Real Estate LLC - Sovereign Executive Dashboard Page
 * Standard: AEGIS Canonical 12-Way Architecture Standard (Page Orchestrator)
 * Single Purpose File Law: < 350 lines
 * Protocol: Turing Protocol Deep URL Routing & MESH_TOPOLOGY Protocol Anchors
 */

import React, { FC, useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { ExecutiveTopNavbar } from '../../components/dashboard/ExecutiveTopNavbar';
import { ExecutiveVSCodeSidebar } from '../../components/dashboard/ExecutiveVSCodeSidebar';
import { ExecutiveAIVSCodeSidebar } from '../../components/dashboard/ExecutiveAIVSCodeSidebar';
import { GlobalEntityCommandPalette } from '../../components/dashboard/GlobalEntityCommandPalette';
import { CorporateDepartmentsProvider } from '../../context/CorporateDepartmentsContext';
import { ErmsProvider } from '../../context/ErmsContext';
import { VSCodeBreadcrumbs } from '../../components/dashboard/VSCodeBreadcrumbs';
import { DashboardContentRouter } from './DashboardContentRouter';
import { GoLiveLeasingCommandStrip } from '../../components/dashboard/GoLiveLeasingCommandStrip';
import { RoleConfirmationModal } from '../../components/auth/RoleConfirmationModal';
import { useUserRole } from '../../context/UserRoleContext';
import {
  VALID_DASHBOARD_TABS,
  useSidebarToggles,
  resolveSidebarItemRoute,
  normalizeDashboardRoute,
} from './ModernDashboardPage.logic';
import type { ActivityTab } from '../../components/dashboard/ExecutiveVSCodeSidebar/ExecutiveVSCodeSidebar.logic';

export const ModernDashboardPage: FC = () => {
  const { isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const roleContext = useUserRole();
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);

  // Canonical Hierarchical Route Resolution
  const parsedRoute = normalizeDashboardRoute(location.pathname);
  const pathParts = location.pathname
    .replace(/^\/dashboard\/?/, '')
    .split('/')
    .filter(Boolean);

  const activeTab: ActivityTab = parsedRoute.activeTab;
  const activeItemId = parsedRoute.activeItemId;
  const isRootOverview = !activeItemId;

  const queryParams = new URLSearchParams(location.search);
  const isReadOnly = queryParams.get('mode') === 'view' || queryParams.get('mode') === 'execution';

  let ermsSubTab: 'entities' | 'relationships' | 'graph' | 'matrix' = 'entities';
  let ermsEntityId: string | null = null;
  let ermsRelationshipId: string | null = null;
  const isLegacyRelationships = pathParts[0] === 'relationships';
  const isErmsRootOverview =
    !isLegacyRelationships &&
    (activeTab === 'erms' || activeTab === 'relationships') &&
    (pathParts.length === 1 || !pathParts[1] || (pathParts[0] === 'erms' && !pathParts[1]));

  if (activeTab === 'erms' || activeTab === 'relationships') {
    const subIdentifier = pathParts[1];
    const recId = pathParts[2];
    if (subIdentifier === 'entities') {
      ermsSubTab = 'entities';
      ermsEntityId = recId || null;
    } else if (subIdentifier === 'relationships') {
      ermsSubTab = 'relationships';
      ermsRelationshipId = recId || null;
    } else if (subIdentifier === 'graph') {
      ermsSubTab = 'graph';
    } else if (subIdentifier === 'matrix') {
      ermsSubTab = 'matrix';
    }
  }

  const [activeAgent, setActiveAgent] = useState<{ id: string; name: string } | null>(null);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const { isLeftCollapsed, isRightCollapsed, toggleLeftSidebar, toggleRightSidebar } =
    useSidebarToggles();

  const isZenWorkspace =
    activeTab === 'linda' ||
    activeAgent?.id === 'linda' ||
    (activeTab === 'ai-command' && (activeItemId === 'linda' || !activeItemId));

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const isMdOrFounder = Boolean(
      roleContext?.isManagingDirector ||
      roleContext?.isFounder ||
      roleContext?.role === 'managing_director'
    );
    if (isMdOrFounder) {
      setIsRoleModalOpen(false);
      return;
    }
    if (
      roleContext?.user &&
      roleContext.user.id !== 'guest_user' &&
      (!roleContext.isRoleConfirmed || roleContext.role === 'guest')
    ) {
      setIsRoleModalOpen(true);
      return;
    }
    if (roleContext?.isRoleConfirmed && roleContext.role === 'agent' && !roleContext.isManagingDirector && !roleContext.isFounder) {
      const topSegment = pathParts[0] || '';
      if (topSegment !== 'broker' && topSegment !== 'profile') {
        navigate('/dashboard/broker', { replace: true });
        return;
      }
    }
    if (pathParts.length === 0 && roleContext?.isRoleConfirmed) {
      if (roleContext.role === 'landlord') navigate('/dashboard/landlord', { replace: true });
      else if (roleContext.role === 'tenant') navigate('/dashboard/tenant', { replace: true });
      else if (roleContext.role === 'agent') navigate('/dashboard/broker', { replace: true });
    }
  }, [
    pathParts.length,
    roleContext?.user,
    roleContext?.role,
    roleContext?.isRoleConfirmed,
    roleContext?.isManagingDirector,
    roleContext?.isFounder,
    navigate,
  ]);

  const handleSelectSidebarTab = (tab: ActivityTab) => {
    setActiveAgent(null);
    navigate(resolveSidebarItemRoute(tab, tab));
  };

  const handleSelectSidebarItem = (key: string) => {
    setActiveAgent(null);
    navigate(resolveSidebarItemRoute(key, activeTab));
  };

  const handleSelectRightExplorerItem = (key: string, label: string) => {
    const viewPrefixes: Record<string, string> = {
      'dept-': '/dashboard/dms/departments/',
      'task-': '/dashboard/tms/tasks/',
      'prop-': '/dashboard/pms/properties/',
      'deal-': '/dashboard/fms/deals/',
      'emp-': '/dashboard/ems/employees/',
    };
    for (const [pfx, route] of Object.entries(viewPrefixes)) {
      if (key.startsWith(pfx)) {
        const id = key.replace(pfx, '');
        const mode = pfx === 'task-' ? 'execution' : 'view';
        return navigate(`${route}${id}?mode=${mode}`);
      }
    }
    handleSelectSidebarItem(key);
  };

  const isMdOrFounder = Boolean(
    roleContext?.isManagingDirector ||
    roleContext?.isFounder ||
    roleContext?.role === 'managing_director'
  );

  return (
    <div
      style={{
        height: '100vh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: isDark ? '#020617' : '#FFFFFF',
        overflow: 'hidden',
      }}
    >
      <CorporateDepartmentsProvider>
        <ErmsProvider>
          <div style={{ position: 'relative' }}>
            <ExecutiveTopNavbar
              sticky={true}
              homeRoute="/dashboard"
              isZenMode={isZenWorkspace}
              isLeftSidebarOpen={!isLeftCollapsed}
              isRightSidebarOpen={!isRightCollapsed}
              onToggleLeftSidebar={toggleLeftSidebar}
              onToggleRightSidebar={toggleRightSidebar}
              onSelectWorkspace={workspaceId => {
                if (workspaceId === 'WHITE_CAVES_HQ' && isLeftCollapsed) {
                  toggleLeftSidebar();
                } else if (workspaceId === 'AICC_SANCTUM' && isRightCollapsed) {
                  toggleRightSidebar();
                }
              }}
            />
            {!isZenWorkspace && (
              <button
                type="button"
                onClick={() => setIsCommandPaletteOpen(true)}
                data-testid="quick-command-palette-btn"
                style={{
                  position: 'absolute',
                  right: '260px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 10,
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: '6px',
                  padding: '4px 10px',
                  color: '#EF4444',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>⌘ Quick Find</span>
                <kbd
                  style={{
                    background: 'rgba(0, 0, 0, 0.3)',
                    padding: '1px 5px',
                    borderRadius: '4px',
                    fontSize: '0.65rem',
                  }}
                >
                  Ctrl+K
                </kbd>
              </button>
            )}
          </div>
          {!isZenWorkspace && <VSCodeBreadcrumbs onNavigate={navigate} />}

          {isCommandPaletteOpen && (
            <GlobalEntityCommandPalette
              isOpen={isCommandPaletteOpen}
              onClose={() => setIsCommandPaletteOpen(false)}
              onSelectEntity={entity => {
                navigate(entity.route);
                setIsCommandPaletteOpen(false);
              }}
            />
          )}

          <div style={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' }}>
            {!(roleContext?.role === 'agent' && !isMdOrFounder) && (
              <ExecutiveVSCodeSidebar
                activeTab={activeTab}
                onSelectTab={handleSelectSidebarTab}
                onSelectItem={handleSelectSidebarItem}
                onOpenDeptManager={() => navigate('/dashboard/departments/slots')}
                isCollapsed={isLeftCollapsed}
                onToggleCollapse={toggleLeftSidebar}
              />
            )}

            <main
              style={{
                flex: 1,
                height: '100%',
                overflowY: 'auto',
                backgroundColor: isDark ? '#020617' : '#F8FAFC',
                color: isDark ? '#F8FAFC' : '#0F172A',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
              }}
              data-testid="viewport-main-area"
            >
              {!(roleContext?.role === 'agent' && !isMdOrFounder) && (isRootOverview || isZenWorkspace) && (
                <GoLiveLeasingCommandStrip />
              )}
              {roleContext?.role === 'agent' && !isMdOrFounder && pathParts[0] !== 'profile' ? (
                <div data-testid="agent-empty-dashboard" style={{ flex: 1 }} />
              ) : (
                <DashboardContentRouter
                  activeTab={activeTab}
                  isRootOverview={isRootOverview}
                  activeItemId={activeItemId}
                  isReadOnly={isReadOnly}
                  isErmsRootOverview={isErmsRootOverview}
                  ermsSubTab={ermsSubTab}
                  ermsEntityId={ermsEntityId}
                  ermsRelationshipId={ermsRelationshipId}
                  activeAgent={activeAgent}
                  navigate={navigate}
                  onOpenRoleModal={() => setIsRoleModalOpen(true)}
                />
              )}
            </main>

            {!(roleContext?.role === 'agent' && !isMdOrFounder) && (
              <ExecutiveAIVSCodeSidebar
                activeDomain={activeTab}
                activeEntityId={activeItemId || undefined}
                onSelectAgent={(agentId, agentName) => {
                setActiveAgent({ id: agentId, name: agentName });
                const normalized = agentId.toLowerCase();
                if (normalized === 'zoe') {
                  navigate('/dashboard/zoe');
                } else if (normalized === 'linda') {
                  navigate('/dashboard/linda');
                } else if (normalized === 'diana' || normalized === 'diana-email') {
                  navigate('/dashboard/diana');
                } else if (normalized === 'daisy' || normalized === 'daisy-leasing') {
                  navigate('/dashboard/leasing');
                } else if (normalized === 'mary' || normalized === 'mary-inventory') {
                  navigate('/dashboard/inventory');
                } else if (normalized === 'henry') {
                  navigate('/dashboard/henry');
                } else if (normalized === 'leasing-cockpit') {
                  navigate('/dashboard/leasing-cockpit');
                } else if (normalized === 'aicc-sanctum') {
                  navigate('/aicc-sanctum');
                } else if (normalized === 'ai-command') {
                  navigate('/dashboard/aiams');
                } else {
                  setActiveAgent(null);
                  navigate(`/dashboard/aiams/${agentId}`);
                }
              }}
              onSelectItem={handleSelectRightExplorerItem}
                isCollapsed={isRightCollapsed}
                onToggleCollapse={toggleRightSidebar}
              />
            )}
          </div>

          <RoleConfirmationModal
            isOpen={
              isRoleModalOpen &&
              !roleContext?.isManagingDirector &&
              !roleContext?.isFounder &&
              roleContext?.role !== 'agent'
            }
            onClose={() => setIsRoleModalOpen(false)}
            onRoleConfirmed={confirmed =>
              navigate(`/dashboard/${confirmed === 'agent' ? 'broker' : confirmed}`)
            }
          />
        </ErmsProvider>
      </CorporateDepartmentsProvider>
    </div>
  );
};

export default ModernDashboardPage;
