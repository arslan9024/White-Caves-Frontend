// FILE: src/components/dashboard/AgentDashboard/AgentDashboard.tsx
/**
 * Dedicated Minimal Agent Dashboard (/dashboard/broker)
 * Standard: AEG-051 (Need-to-Know) & AEG-052 (Atomic Leaf Re-Render)
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Building2, Calendar, LogOut, RefreshCw, User, Users } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { useUserRole } from '../../../context/UserRoleContext';
import { AgentDealsTab } from './AgentDealsTab';
import { AgentInventoryTab } from './AgentInventoryTab';
import { AgentLeadsTab } from './AgentLeadsTab';
import { AgentViewingsTab } from './AgentViewingsTab';
import type { AgentDashboardTab } from './AgentDashboard.types';
import { useAgentDashboardData } from './useAgentDashboardData';

export const AgentDashboard: React.FC = React.memo(() => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const roleContext = useUserRole();
  const [activeTab, setActiveTab] = useState<AgentDashboardTab>('leads');

  const agentId = roleContext?.user?.id || '';
  const agentName = roleContext?.user?.name || roleContext?.user?.email || 'Agent';

  const {
    leads,
    deals,
    viewings,
    properties,
    loading,
    error,
    refresh,
    advanceLeadStage,
    updateViewingStatus,
  } = useAgentDashboardData(agentId);

  const border = isDark ? '#1E293B' : '#E2E8F0';
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const muted = isDark ? '#94A3B8' : '#64748B';

  const handleSignOut = () => {
    roleContext?.logout();
    navigate('/signin');
  };

  const tabs: Array<{
    id: AgentDashboardTab;
    label: string;
    count: number;
    icon: React.ReactNode;
  }> = [
    { id: 'leads', label: 'My Leads', count: leads.length, icon: <Users size={15} /> },
    { id: 'deals', label: 'My Deals', count: deals.length, icon: <Briefcase size={15} /> },
    { id: 'viewings', label: 'My Viewings', count: viewings.length, icon: <Calendar size={15} /> },
    {
      id: 'inventory',
      label: 'DH2 Inventory',
      count: properties.length,
      icon: <Building2 size={15} />,
    },
  ];

  return (
    <div
      data-testid="agent-dashboard"
      className="flex-1 px-7 py-6 flex flex-col gap-5 max-w-[1280px] w-full mx-auto"
    >
      <header
        className={`flex flex-wrap justify-between items-center gap-3 pb-4 border-b ${
          isDark ? 'border-slate-800' : 'border-slate-200'
        }`}
      >
        <div>
          <h1 className="m-0 text-xl font-extrabold">Agent Workspace</h1>
          <div className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {agentName} {agentId ? `· ID: ${agentId}` : ''}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
              isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
            }`}
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            type="button"
            data-testid="agent-profile-link"
            onClick={() => navigate('/dashboard/profile')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
              isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
            }`}
          >
            <User size={14} /> Profile
          </button>
          <button
            type="button"
            data-testid="agent-signout-btn"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-none bg-red-500 text-white text-xs font-semibold cursor-pointer"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </header>

      <nav className="flex flex-wrap gap-2">
        {tabs.map(tab => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`agent-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-[13px] font-bold cursor-pointer ${
                active
                  ? 'border-red-500 bg-red-500/10 text-red-500'
                  : isDark
                    ? 'border-slate-800 bg-slate-900'
                    : 'border-slate-200 bg-white'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span
                className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                  isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </nav>

      {error ? (
        <div className="p-3 rounded-lg bg-red-500/10 text-red-500 text-[13px]">{error}</div>
      ) : null}

      {loading ? (
        <div
          className={`p-8 text-center text-[13px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
        >
          Loading your workspace...
        </div>
      ) : (
        <>
          {activeTab === 'leads' && (
            <AgentLeadsTab leads={leads} isDark={isDark} onAdvanceStage={advanceLeadStage} />
          )}
          {activeTab === 'deals' && <AgentDealsTab deals={deals} isDark={isDark} />}
          {activeTab === 'viewings' && (
            <AgentViewingsTab
              viewings={viewings}
              isDark={isDark}
              onUpdateStatus={updateViewingStatus}
            />
          )}
          {activeTab === 'inventory' && (
            <AgentInventoryTab properties={properties} agentId={agentId} isDark={isDark} />
          )}
        </>
      )}
    </div>
  );
});

AgentDashboard.displayName = 'AgentDashboard';
