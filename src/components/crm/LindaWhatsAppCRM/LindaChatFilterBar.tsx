// FILE: src/components/crm/LindaWhatsAppCRM/LindaChatFilterBar.tsx
import React, { FC } from 'react';
import { Filter, MessagesSquare, Megaphone, User, Users, Flame, Reply, UserCheck, ShieldAlert, MapPin } from 'lucide-react';
import { DH2_CANONICAL_CLUSTERS, type LindaQuickPill } from './lindaChatFilters.formula';

export interface LindaChatFilterBarProps {
  isDark: boolean;
  accountOptions: Array<{
    id: string;
    label: string;
    status?: 'connected' | 'needs_auth' | 'offline';
  }>;
  selectedAccount: string;
  onSelectAccount?: (accountId: string) => void;
  chatTypeFilter: LindaQuickPill;
  onSelectChatType?: (type: LindaQuickPill) => void;
  selectedCluster?: string;
  onSelectCluster?: (cluster: string) => void;
}

export const LindaChatFilterBar: FC<LindaChatFilterBarProps> = ({
  isDark,
  accountOptions,
  selectedAccount,
  onSelectAccount,
  chatTypeFilter,
  onSelectChatType,
  selectedCluster = 'ALL',
  onSelectCluster,
}) => {
  const getStatusBadge = (status?: string) => {
    if (status === 'connected') return '🟢 ';
    if (status === 'needs_auth') return '🟡 ';
    if (status === 'offline') return '🔴 ';
    return '';
  };

  return (
    <>
      {accountOptions.length > 0 && onSelectAccount && (
        <div
          data-testid="wa-account-filter-bar"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 10px',
            background: isDark ? '#111B21' : '#FFFFFF',
            borderBottom: isDark ? '1px solid rgba(255,255,255,0.04)' : '1px solid #E2E8F0',
          }}
        >
          <Filter size={12} color={isDark ? '#8696A0' : '#64748B'} />
          <select
            aria-label="Filter by WhatsApp Account"
            data-testid="wa-account-dropdown"
            value={selectedAccount}
            onChange={e => onSelectAccount(e.target.value)}
            style={{
              flex: 1,
              background: isDark ? '#202C33' : '#F8FAFC',
              border: '1px solid rgba(37, 211, 102, 0.4)',
              borderRadius: 6,
              color: isDark ? '#86EFAC' : '#15803D',
              padding: '4px 6px',
              fontSize: 10,
              fontWeight: 700,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            {accountOptions.map(opt => (
              <option key={opt.id} value={opt.id}>
                {getStatusBadge(opt.status)}
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Cluster Selector & Quick Filters */}
      <div
        data-testid="wa-cluster-and-tools-bar"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '4px 10px',
          background: isDark ? '#111B21' : '#FFFFFF',
          borderBottom: isDark ? '1px solid rgba(255,255,255,0.04)' : '1px solid #E2E8F0',
        }}
      >
        <MapPin size={12} color="#EF4444" />
        <span style={{ fontSize: 10, fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B' }}>
          DH2 Cluster:
        </span>
        <select
          aria-label="Filter by DAMAC Hills 2 Cluster"
          data-testid="wa-cluster-dropdown"
          value={selectedCluster}
          onChange={e => onSelectCluster?.(e.target.value)}
          style={{
            flex: 1,
            background: isDark ? '#202C33' : '#F8FAFC',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 6,
            color: isDark ? '#FCA5A5' : '#DC2626',
            padding: '3px 6px',
            fontSize: 10,
            fontWeight: 700,
            cursor: 'pointer',
            outline: 'none',
          }}
        >
          {DH2_CANONICAL_CLUSTERS.map(cl => (
            <option key={cl} value={cl}>
              {cl === 'ALL' ? '🏘️ All Clusters (DAMAC Hills 2)' : `📍 ${cl}`}
            </option>
          ))}
        </select>
      </div>

      {onSelectChatType && (
        <div
          data-testid="wa-chat-filter-tabs"
          style={{
            display: 'flex',
            gap: 4,
            padding: '6px 10px',
            background: isDark ? '#111B21' : '#FFFFFF',
            borderBottom: isDark ? '1px solid rgba(255,255,255,0.04)' : '1px solid #E2E8F0',
            overflowX: 'auto',
          }}
        >
          {[
            { id: 'all', label: 'All', icon: MessagesSquare },
            { id: 'hot_leads', label: 'Hot Leads 🔥', icon: Flame, color: '#EF4444' },
            { id: 'replied', label: 'Replied', icon: Reply, color: '#38BDF8' },
            { id: 'stage_2_closers', label: 'Stage 2 Closers', icon: UserCheck, color: '#4ADE80' },
            { id: 'tenanted_dnd', label: 'Tenanted / DND', icon: ShieldAlert, color: '#FCD34D' },
            { id: 'landlords', label: 'Landlords (Rentals)', icon: User },
            { id: 'campaign', label: 'Outreach Leads', icon: Megaphone },
            { id: 'direct', label: 'Direct', icon: User },
            { id: 'groups', label: 'Groups', icon: Users },
          ].map(tab => {
            const Icon = tab.icon;
            const active = chatTypeFilter === tab.id;
            const accentColor = tab.color || '#25D366';
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`wa-tab-${tab.id}`}
                onClick={() => onSelectChatType(tab.id as LindaQuickPill)}
                style={{
                  padding: '4px 8px',
                  borderRadius: 6,
                  border: active ? `1px solid ${accentColor}` : '1px solid transparent',
                  background: active ? `${accentColor}25` : isDark ? '#202C33' : '#F1F5F9',
                  color: active ? accentColor : isDark ? '#94A3B8' : '#64748B',
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  whiteSpace: 'nowrap',
                }}
              >
                <Icon size={11} />
                <span>{tab.label}</span>
              </button>
            );
          })}
          <select
            aria-label="Filter by Chat Type"
            data-testid="wa-type-dropdown"
            value={chatTypeFilter}
            onChange={e => onSelectChatType(e.target.value as LindaQuickPill)}
            style={{ display: 'none' }}
          >
            <option value="all">All Chats</option>
            <option value="hot_leads">Hot Leads 🔥</option>
            <option value="replied">Replied</option>
            <option value="stage_2_closers">Stage 2 Closers</option>
            <option value="tenanted_dnd">Tenanted / DND</option>
            <option value="campaign">Campaign Leads</option>
            <option value="direct">Direct Chats</option>
            <option value="groups">Groups</option>
          </select>
        </div>
      )}
    </>
  );
};
