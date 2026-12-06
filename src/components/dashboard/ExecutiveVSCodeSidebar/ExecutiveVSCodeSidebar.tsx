// FILE: src/components/dashboard/ExecutiveVSCodeSidebar/ExecutiveVSCodeSidebar.tsx
/**
 * White Caves Real Estate LLC - Executive VSCode Sidebar Master Hub
 * Standard: AEGIS Canonical 12-Way Architecture Standard & Single Purpose File Law
 * Single Purpose File Law: < 350 lines
 * Protocol: Turing Protocol Law T11 (Level 5 RBAC Boundary & Sovereign Privacy Vault)
 */

import React, { FC } from 'react';
import { Search, Building, Plus, PanelLeftClose, PanelLeft } from 'lucide-react';
import { PublicOfficeDrawer, type PublicDrawerItem } from './PublicOfficeDrawer';
import { useExecutiveVSCodeSidebarLogic, ActivityTab } from './ExecutiveVSCodeSidebar.logic';
import { UserRoleContext } from '../../../context/UserRoleContext';
import { SidebarSovereignAISection } from './SidebarSovereignAISection';
import { SidebarActivityBar } from './SidebarActivityBar';
import { SidebarDepartmentsList } from './SidebarDepartmentsList';
import { ContextualHierarchyTree } from './ContextualHierarchyTree';
import { SidebarEmployeesList } from './SidebarEmployeesList';
import { SidebarAiAssistantsList } from './SidebarAiAssistantsList';
import { SidebarTasksList } from './SidebarTasksList';
import { SidebarLeaderboardList } from './SidebarLeaderboardList';
import { SidebarREPropertiesList } from './SidebarREPropertiesList';
import { SidebarDealsList } from './SidebarDealsList';
import { SidebarDocumentsList } from './SidebarDocumentsList';
import { SidebarRelationshipsList } from './SidebarRelationshipsList';
import { SidebarCustomersList } from './SidebarCustomersList';
import { SidebarRolesList } from './SidebarRolesList';
import { SidebarEnterpriseList } from './SidebarEnterpriseList';
import {
  SidebarLayoutContainer,
  ExplorerDrawer,
  ExplorerHeader,
  FilterBarWrapper,
  ResizeHandle,
} from './ExecutiveVSCodeSidebar.styles';
import { TAB_HEADER_MAP, SEARCH_PLACEHOLDER_MAP } from './ExecutiveVSCodeSidebar.data';

export type { PublicDrawerItem };

export interface ExecutiveVSCodeSidebarProps {
  activeTab?: ActivityTab;
  onSelectTab?: (tab: ActivityTab) => void;
  onSelectItem?: (key: string, label: string) => void;
  onOpenDeptManager?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  publicOfficeOnly?: boolean;
  publicDrawerItems?: readonly PublicDrawerItem[];
  activePublicItemId?: string;
  onSelectPublicItem?: (id: string) => void;
}

export const ExecutiveVSCodeSidebar: FC<ExecutiveVSCodeSidebarProps> = ({
  activeTab: controlledTab,
  onSelectTab,
  onSelectItem,
  onOpenDeptManager,
  isCollapsed: controlledCollapsed,
  onToggleCollapse,
  publicOfficeOnly = false,
  publicDrawerItems = [],
  activePublicItemId,
  onSelectPublicItem,
}) => {
  const [isPublicDrawerOpen, setIsPublicDrawerOpen] = React.useState(true);
  const {
    activeTab,
    isCollapsed,
    width,
    filterQuery,
    setFilterQuery,
    setActiveItemKey,
    toggleCollapse,
    handleSelectTab,
    handleToggleDrawerForTab,
    handleMouseDown,
  } = useExecutiveVSCodeSidebarLogic({
    activeTab: controlledTab,
    onSelectTab,
    isCollapsed: controlledCollapsed,
    onToggleCollapse,
  });

  const roleContext = React.useContext(UserRoleContext);
  const role = roleContext?.role || 'managing_director';
  const isDirectorate = Boolean(
    !roleContext ||
    roleContext?.isFounder ||
    roleContext?.isManagingDirector ||
    (roleContext?.accessLevel && roleContext.accessLevel >= 3)
  );

  const [deptViewMode, setDeptViewMode] = React.useState<'slots' | 'tree'>('tree');

  const handleLeafClick = (key: string, label: string) => {
    setActiveItemKey(key);
    if (onSelectItem) onSelectItem(key, label);
  };

  const headerInfo = TAB_HEADER_MAP[activeTab] || {
    icon: <Building size={14} color="#EF4444" />,
    label: 'Departments Hub (12 Slots)',
  };

  return (
    <SidebarLayoutContainer
      $isCollapsed={publicOfficeOnly ? !isPublicDrawerOpen : isCollapsed}
      $width={width}
      data-testid="executive-vscode-sidebar"
    >
      {/* ── 1. Vertical Activity Bar (48px) ────────────────────────── */}
      {publicOfficeOnly ? (
        <PublicOfficeDrawer
          isOpen={isPublicDrawerOpen}
          onToggleOpen={() => setIsPublicDrawerOpen(prev => !prev)}
          items={publicDrawerItems}
          activeItemId={activePublicItemId}
          onSelectItem={onSelectPublicItem}
        />
      ) : (
        <SidebarActivityBar
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onToggleDrawerForTab={handleToggleDrawerForTab}
          role={role}
          isDirectorate={isDirectorate}
        />
      )}

      {/* ── 2. Collapsible Explorer Drawer ─────────────────────────── */}
      {!publicOfficeOnly && (
      <ExplorerDrawer $isCollapsed={isCollapsed}>
        <ExplorerHeader>
          <div className="title-wrap">
            {headerInfo.icon}
            <span>{headerInfo.label}</span>
          </div>
          <div className="actions-wrap">
            {activeTab === 'departments' && (
              <button
                className="icon-action-btn"
                title="Create Department Blueprint"
                onClick={onOpenDeptManager}
                data-testid="sidebar-action-new-dept"
              >
                <Plus size={14} />
              </button>
            )}
            <button
              className="icon-action-btn"
              title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              onClick={toggleCollapse}
              data-testid="sidebar-collapse-toggle-btn"
            >
              {isCollapsed ? <PanelLeft size={14} /> : <PanelLeftClose size={14} />}
            </button>
          </div>
        </ExplorerHeader>

        {/* ── Filter Bar ───────────────────── */}
        <FilterBarWrapper>
          <div className="input-wrap">
            <Search size={12} className="search-icon" />
            <input
              type="text"
              placeholder={SEARCH_PLACEHOLDER_MAP[activeTab] || 'Filter modules & squads...'}
              value={filterQuery}
              onChange={e => setFilterQuery(e.target.value)}
            />
          </div>
        </FilterBarWrapper>

        {/* ── View Selection in Drawer ─────── */}
        {activeTab === 'departments' ? (
          <>
            <div style={{ display: 'flex', gap: '4px', padding: '0 8px 6px' }}>
              <button
                type="button"
                onClick={() => setDeptViewMode('tree')}
                data-testid="sidebar-dept-mode-tree"
                style={{
                  flex: 1,
                  padding: '4px 6px',
                  fontSize: '0.66rem',
                  fontWeight: 700,
                  borderRadius: '6px',
                  border:
                    deptViewMode === 'tree'
                      ? '1px solid #EF4444'
                      : '1px solid rgba(255,255,255,0.08)',
                  backgroundColor:
                    deptViewMode === 'tree' ? 'rgba(239,68,68,0.15)' : 'rgba(15,23,42,0.5)',
                  color: deptViewMode === 'tree' ? '#FFFFFF' : '#94A3B8',
                  cursor: 'pointer',
                }}
              >
                1-12-108 Tree
              </button>
              <button
                type="button"
                onClick={() => setDeptViewMode('slots')}
                data-testid="sidebar-dept-mode-slots"
                style={{
                  flex: 1,
                  padding: '4px 6px',
                  fontSize: '0.66rem',
                  fontWeight: 700,
                  borderRadius: '6px',
                  border:
                    deptViewMode === 'slots'
                      ? '1px solid #EF4444'
                      : '1px solid rgba(255,255,255,0.08)',
                  backgroundColor:
                    deptViewMode === 'slots' ? 'rgba(239,68,68,0.15)' : 'rgba(15,23,42,0.5)',
                  color: deptViewMode === 'slots' ? '#FFFFFF' : '#94A3B8',
                  cursor: 'pointer',
                }}
              >
                12 Slots CRUD
              </button>
            </div>
            {deptViewMode === 'tree' ? (
              <ContextualHierarchyTree
                onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
              />
            ) : (
              <SidebarDepartmentsList
                filterQuery={filterQuery}
                onOpenCreate={onOpenDeptManager}
                onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
              />
            )}
          </>
        ) : activeTab === 'employees' ? (
          <SidebarEmployeesList
            filterQuery={filterQuery}
            onSelectEmployee={(id, name) => handleLeafClick(`emp-${id}`, `Employee: ${name}`)}
            onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
          />
        ) : activeTab === 'aiams' || activeTab === 'ai-command' ? (
          <SidebarAiAssistantsList
            filterQuery={filterQuery}
            onSelectAgent={(id, name) => handleLeafClick(`ai-${id}`, `AI Agent: ${name}`)}
            onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
          />
        ) : activeTab === 'tasks' ? (
          <SidebarTasksList
            filterQuery={filterQuery}
            onSelectTask={(id, title) => handleLeafClick(`task-${id}`, `Task: ${title}`)}
            onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
          />
        ) : activeTab === 'leaderboard' ? (
          <SidebarLeaderboardList
            filterQuery={filterQuery}
            onSelectMember={(id, name) => handleLeafClick(`lead-${id}`, `Leaderboard: ${name}`)}
            onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
          />
        ) : activeTab === 'REproperties' ? (
          <SidebarREPropertiesList
            filterQuery={filterQuery}
            onSelectProperty={(id, title) => handleLeafClick(`prop-${id}`, `Property: ${title}`)}
            onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
          />
        ) : activeTab === 'deals' ? (
          <SidebarDealsList
            filterQuery={filterQuery}
            onSelectDeal={(id, title) => handleLeafClick(`deal-${id}`, `Deal: ${title}`)}
            onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
          />
        ) : activeTab === 'customers' ? (
          <SidebarCustomersList
            filterQuery={filterQuery}
            onSelectCustomer={(id, name) => handleLeafClick(`cust-${id}`, `Customer: ${name}`)}
            onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
          />
        ) : activeTab === 'documents' ? (
          <SidebarDocumentsList
            filterQuery={filterQuery}
            onSelectDoc={(id, title) => handleLeafClick(`doc-${id}`, `Doc: ${title}`)}
            onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
          />
        ) : activeTab === 'relationships' || activeTab === 'erms' ? (
          <SidebarRelationshipsList
            filterQuery={filterQuery}
            onSelectChain={(id, name) => handleLeafClick(`rel-${id}`, `Chain: ${name}`)}
            onSelectEntity={(id, name) => handleLeafClick(`entity-${id}`, `Entity: ${name}`)}
            onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
          />
        ) : activeTab === 'roles' ? (
          <SidebarRolesList
            filterQuery={filterQuery}
            onSelectRole={(id, name) => handleLeafClick(`role-${id}`, `Role: ${name}`)}
            onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
          />
        ) : activeTab === 'audit' ||
          activeTab === 'governance' ||
          activeTab === 'commissions' ||
          activeTab === 'performance' ||
          activeTab === 'viewings' ||
          activeTab === 'analytics' ||
          activeTab === 'module' ? (
          <SidebarEnterpriseList
            activeTab={activeTab}
            filterQuery={filterQuery}
            onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
          />
        ) : (
          <SidebarDepartmentsList
            filterQuery={filterQuery}
            onOpenCreate={onOpenDeptManager}
            onNavigateToView={route => handleLeafClick(`route-${route}`, route)}
          />
        )}
        <SidebarSovereignAISection
          onNavigate={route => handleLeafClick(`route-${route}`, route)}
          currentPath={typeof window !== 'undefined' ? window.location.pathname : ''}
        />
      </ExplorerDrawer>
      )}

      {/* ── 3. Draggable Resizing Splitter on the Right Edge ───────── */}
      {(publicOfficeOnly ? isPublicDrawerOpen : !isCollapsed) && (
        <ResizeHandle onMouseDown={handleMouseDown} />
      )}
    </SidebarLayoutContainer>
  );
};

export default ExecutiveVSCodeSidebar;
