// FILE: src/components/dashboard/AgentDashboard/AgentDashboard.tsx
/**
 * Dedicated Minimal Agent Dashboard (/dashboard/broker)
 * Standard: AEG-051 (Need-to-Know) & AEG-052 (Atomic Leaf Re-Render)
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Calendar,
  LogOut,
  RefreshCw,
  User,
  Users,
} from 'lucide-react';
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
    { id: 'inventory', label: 'DH2 Inventory', count: properties.length, icon: <Building2 size={15} /> },
  ];

  return (
    <div
      data-testid="agent-dashboard"
      style={{
        flex: 1,
        padding: '24px 28px',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        maxWidth: 1280,
        width: '100%',
        margin: '0 auto',
      }}
    >
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          paddingBottom: 16,
          borderBottom: `1px solid ${border}`,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Agent Workspace</h1>
          <div style={{ fontSize: 12, color: muted, marginTop: 2 }}>
            {agentName} {agentId ? `· ID: ${agentId}` : ''}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 12px',
              borderRadius: 8,
              border: `1px solid ${border}`,
              backgroundColor: cardBg,
              color: 'inherit',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            type="button"
            data-testid="agent-profile-link"
            onClick={() => navigate('/dashboard/profile')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 12px',
              borderRadius: 8,
              border: `1px solid ${border}`,
              backgroundColor: cardBg,
              color: 'inherit',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <User size={14} /> Profile
          </button>
          <button
            type="button"
            data-testid="agent-signout-btn"
            onClick={handleSignOut}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 12px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: '#EF4444',
              color: '#FFFFFF',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </header>

      <nav style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`agent-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 14px',
                borderRadius: 8,
                border: `1px solid ${active ? '#EF4444' : border}`,
                backgroundColor: active ? 'rgba(239,68,68,0.12)' : cardBg,
                color: active ? '#EF4444' : 'inherit',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span
                style={{
                  fontSize: 11,
                  padding: '1px 7px',
                  borderRadius: 999,
                  backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                  color: muted,
                }}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </nav>

      {error ? (
        <div
          style={{
            padding: 12,
            borderRadius: 8,
            backgroundColor: 'rgba(239,68,68,0.1)',
            color: '#EF4444',
            fontSize: 13,
          }}
        >
          {error}
        </div>
      ) : null}

      {loading ? (
        <div style={{ padding: 32, textAlign: 'center', color: muted, fontSize: 13 }}>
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
