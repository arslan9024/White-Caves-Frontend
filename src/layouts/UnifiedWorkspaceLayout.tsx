/**
 * UnifiedWorkspaceLayout.tsx — View Layer (Master Facade & Root Container)
 *
 * Upgraded Sovereign Layout with Large Sidebar Tiles, Sub-Item Accordion Trees,
 * High-Density Telemetry Viewports, and Full Integration with Zoe AI & Aurora SWE Docs.
 * Palette: var(--primary-red, #EF4444) | var(--white, #FFFFFF) | var(--card-dark, #1E293B)
 */

import React, { useEffect, useReducer, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopNavbar from '../components/TopNavbar/TopNavbar';
import { useWorkspaceLayoutLogic } from './UnifiedWorkspaceLayout.logic';
import { WORKSPACE_VIEWS, WorkspaceViewItem } from './UnifiedWorkspaceLayout.data';
import { getLicenseStatuses, hasExpiringLicenses } from '../utils/licenseMonitors';
import { UnifiedWorkspaceSidebar } from './UnifiedWorkspaceSidebar';
import { UnifiedWorkspaceContentHeader } from './UnifiedWorkspaceContentHeader';
import { UnifiedWorkspaceDefaultContent } from './UnifiedWorkspaceDefaultContent';
import { ExecutiveAIVSCodeSidebar } from '../components/dashboard/ExecutiveAIVSCodeSidebar';
import { HierarchyDrawer } from './HierarchyDrawer';
import { computeNextNavState, createInitialNavState } from '../../shared/contracts/navigation.fp';
import { RESPONSIVE_NAV_RULES } from '../../shared/contracts/navigation.constants';
import { resolveInitialSidebarState } from '../../shared/contracts/layoutShell.fp';
import type { UnifiedWorkspaceLayoutProps } from './UnifiedWorkspaceLayout.types';

export const UnifiedWorkspaceLayout: React.FC<UnifiedWorkspaceLayoutProps> = ({
  currentUserEmail = 'arslanmalikgoraha@gmail.com',
  initialViewId = 'VIEW-01',
  defaultSidebarOpen = false,
  children,
}) => {
  const navigate = useNavigate();
  const [navState, dispatchNav] = useReducer(
    computeNextNavState,
    typeof window !== 'undefined'
      ? window.innerWidth < RESPONSIVE_NAV_RULES.TABLET_MAX_WIDTH_PX
      : false,
    isMobile => {
      const base = createInitialNavState(isMobile);
      if (typeof window === 'undefined') return base;
      const pathname = window.location.pathname;
      if (pathname.includes('/aiams') || pathname.includes('/aicc-sanctum')) {
        return computeNextNavState(base, {
          type: 'SELECT_ROOT_WORKSPACE',
          workspaceId: 'AICC_SANCTUM',
        });
      }
      const resolved = resolveInitialSidebarState(pathname, isMobile);
      return {
        ...base,
        ...resolved,
      };
    }
  );
  const [isMdHubOpen, setIsMdHubOpen] = useState(defaultSidebarOpen);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(!navState.isLeftSidebarOpen);
  const [activeSubItemId, setActiveSubItemId] = useState<string | null>(null);

  useEffect(() => {
    setIsSidebarCollapsed(!navState.isLeftSidebarOpen);
  }, [navState.isLeftSidebarOpen]);

  useEffect(() => {
    const handleResize = () => {
      dispatchNav({
        type: 'SET_VIEWPORT_MOBILE_OR_TABLET',
        isMobileOrTablet: window.innerWidth < RESPONSIVE_NAV_RULES.TABLET_MAX_WIDTH_PX,
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const {
    userProfile,
    activeViewCode,
    searchTerm,
    activeCategory,
    activeView,
    categories,
    filteredViews,
    isSidebarOpen,
    setActiveViewCode,
    setSearchTerm,
    setActiveCategory,
    setIsSidebarOpen,
  } = useWorkspaceLayoutLogic(currentUserEmail, initialViewId);

  const isLevel5 = userProfile.isFounder || userProfile.accessLevel >= 5;

  const statuses = React.useMemo(() => getLicenseStatuses(), []);
  const hasAlerts = hasExpiringLicenses(statuses);

  // Match active rich view data if available
  const richViewData: WorkspaceViewItem | undefined = React.useMemo(() => {
    return WORKSPACE_VIEWS.find(
      v => v.code === activeViewCode || v.id === activeViewCode || v.id === activeView.id
    );
  }, [activeViewCode, activeView]);

  const alertBadge = hasAlerts ? (
    <span
      style={{
        width: '10px',
        height: '10px',
        backgroundColor: 'var(--primary-red, #EF4444)',
        borderRadius: '50%',
        display: 'inline-block',
        boxShadow: '0 0 8px var(--primary-red, #EF4444)',
        animation: 'pulse 2s infinite',
      }}
    />
  ) : null;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        width: '100vw',
        backgroundColor: 'var(--white, #FFFFFF)',
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
      }}
    >
      {/* ── FIXED TOP NAVBAR ────────────────────────────────────────────────── */}
      <TopNavbar
        isMDMode={isLevel5}
        activeWorkspace={navState.activeWorkspace}
        isLeftSidebarOpen={navState.isLeftSidebarOpen}
        isRightSidebarOpen={navState.isRightSidebarOpen}
        onSelectWorkspace={workspaceId => {
          dispatchNav({ type: 'SELECT_ROOT_WORKSPACE', workspaceId });
          if (workspaceId === 'WHITE_CAVES_HQ') {
            setIsSidebarCollapsed(false);
            setIsSidebarOpen(true);
          }
        }}
        onToggleLeftSidebar={() => {
          dispatchNav({ type: 'TOGGLE_SIDEBAR', side: 'LEFT' });
          setIsSidebarCollapsed(prev => !prev);
          setIsSidebarOpen(!isSidebarOpen);
        }}
        onToggleRightSidebar={() => {
          dispatchNav({ type: 'TOGGLE_SIDEBAR', side: 'RIGHT' });
        }}
        onToggleSidebar={() => {
          dispatchNav({ type: 'TOGGLE_SIDEBAR', side: 'LEFT' });
          setIsSidebarCollapsed(prev => !prev);
          setIsSidebarOpen(!isSidebarOpen);
        }}
      />

      {/* ── MOBILE/TABLET BACKDROP OVERLAY (< 1024px) ───────────────────────── */}
      {navState.isMobileOrTablet &&
        (navState.isLeftSidebarOpen ||
          navState.isRightSidebarOpen ||
          navState.activeDrawerNodeId !== null) && (
          <div
            data-testid="mobile-sidebar-backdrop"
            onClick={() => dispatchNav({ type: 'CLOSE_ALL_MOBILE_DRAWERS' })}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] z-[990]"
            aria-hidden="true"
          />
        )}

      {/* ── MAIN WORKSPACE BODY ─────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          flex: 1,
          paddingTop: '68px',
          height: 'calc(100vh - 68px)',
          overflow: 'hidden',
        }}
      >
        {/* ── UNIFIED RECURSIVE LEFT SIDEBAR ─────────────────────────────────── */}
        {navState.isLeftSidebarOpen && (
          <UnifiedWorkspaceSidebar
            isSidebarCollapsed={isSidebarCollapsed}
            setIsSidebarCollapsed={setIsSidebarCollapsed}
            isLevel5={isLevel5}
            userProfile={userProfile}
            isMdHubOpen={isMdHubOpen}
            setIsMdHubOpen={setIsMdHubOpen}
            alertBadge={alertBadge}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            categories={categories}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            filteredViews={filteredViews}
            activeViewCode={activeViewCode}
            setActiveViewCode={code => {
              setActiveViewCode(code);
              dispatchNav({
                type: 'OPEN_HIERARCHY_DRAWER',
                nodeId: code,
                hierarchyPath: ['HQ', code],
              });
            }}
            activeSubItemId={activeSubItemId}
            setActiveSubItemId={setActiveSubItemId}
            onNavigate={navigate}
          />
        )}

        {/* ── HIERARCHICAL DRILL-DOWN DRAWER ─────────────────────────────────── */}
        <HierarchyDrawer
          activeNodeId={navState.activeDrawerNodeId}
          hierarchyPath={navState.activeDrawerPath}
          isMobileOrTablet={navState.isMobileOrTablet}
          onClose={() => dispatchNav({ type: 'CLOSE_HIERARCHY_DRAWER' })}
          onNavigate={route => {
            navigate(route);
            if (navState.isMobileOrTablet) {
              dispatchNav({ type: 'CLOSE_ALL_MOBILE_DRAWERS' });
            }
          }}
        />

        {/* ── MAIN CONTENT CANVAS ───────────────────────────────────────────── */}
        <main
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'var(--white, #FFFFFF)',
            overflow: 'hidden',
          }}
        >
          {/* Content Header Banner */}
          <UnifiedWorkspaceContentHeader
            richViewData={richViewData}
            activeView={activeView}
            onNavigate={navigate}
          />

          {/* Content Body Viewport */}
          <div
            style={{
              flex: 1,
              padding: '28px',
              overflowY: 'auto',
              backgroundColor: 'var(--bg-light, #F8FAFC)',
            }}
          >
            {children ? (
              children
            ) : (
              <UnifiedWorkspaceDefaultContent
                activeView={activeView}
                richViewData={richViewData}
                activeSubItemId={activeSubItemId}
                setActiveSubItemId={setActiveSubItemId}
              />
            )}
          </div>
        </main>

        {/* ── EXECUTIVE AI RIGHT SIDEBAR ─────────────────────────────────────── */}
        {navState.isRightSidebarOpen && <ExecutiveAIVSCodeSidebar />}
      </div>
    </div>
  );
};

export default UnifiedWorkspaceLayout;
export type { UnifiedWorkspaceLayoutProps };
