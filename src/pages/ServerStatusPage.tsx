// src/pages/ServerStatusPage.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Cpu,
  Database,
  Globe,
  LayoutDashboard,
  MessageSquare,
  RefreshCw,
  Server,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { ExecutiveTopNavbar } from '../components/dashboard/ExecutiveTopNavbar';
import { ExecutiveVSCodeSidebar } from '../components/dashboard/ExecutiveVSCodeSidebar';
import { ExecutiveAIVSCodeSidebar } from '../components/dashboard/ExecutiveAIVSCodeSidebar';
import { useSidebarToggles } from './dashboard/ModernDashboardPage.logic';
import { CANONICAL_PORTS } from '../../shared/contracts/ports.constants';
import { deriveTelemetrySummary } from './serverStatus/serverStatus.fp';
import { TuiConsoleTab } from './serverStatus/TuiConsoleTab';
import {
  ServerStatusOverviewSection,
  ServerStatusStreamSection,
} from './serverStatus/ServerStatusOverview';
import { useServerStatus } from './serverStatus/useServerStatus';
import './ServerStatusPage.css';

type ServerStatusTab = 'overview' | 'tui';

const ServerStatusPage: React.FC = () => {
  const {
    snapshot,
    loading,
    refreshing,
    error,
    apiLatencyMs,
    socketConnected,
    logs,
    fetchTelemetry,
    clearLogs,
  } = useServerStatus();
  const [activeTab, setActiveTab] = useState<ServerStatusTab | 'stream'>('overview');
  const [selectedMetricId, setSelectedMetricId] = useState<string | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  const { isLeftCollapsed, isRightCollapsed, toggleLeftSidebar, toggleRightSidebar } =
    useSidebarToggles();

  const summary = deriveTelemetrySummary(snapshot);
  const commitSha = typeof __GIT_SHA__ !== 'undefined' ? __GIT_SHA__ : 'dev';
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <ExecutiveTopNavbar
        sticky={true}
        homeRoute="/dashboard"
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
      <div className="flex flex-1 min-h-0">
        {!isLeftCollapsed && (
          <ExecutiveVSCodeSidebar
            onToggleCollapse={toggleLeftSidebar}
            publicOfficeOnly={true}
            activePublicItemId={
              activeTab === 'tui'
                ? (selectedServiceId ?? 'tui')
                : activeTab === 'stream'
                  ? 'stream'
                  : (selectedMetricId ?? 'overview')
            }
            onSelectPublicItem={id => {
              if (id === 'tui') {
                setActiveTab('tui');
                setSelectedServiceId(null);
                setSelectedMetricId(null);
              } else if (id === 'stream') {
                setActiveTab('stream');
                setSelectedServiceId(null);
                setSelectedMetricId(null);
              } else if (id.startsWith('tui-')) {
                setActiveTab('tui');
                setSelectedServiceId(id);
                setSelectedMetricId(null);
              } else if (id === 'overview') {
                setActiveTab('overview');
                setSelectedMetricId(null);
                setSelectedServiceId(null);
              } else {
                setActiveTab('overview');
                setSelectedMetricId(id);
                setSelectedServiceId(null);
              }
            }}
            publicDrawerItems={[
              {
                id: 'overview',
                label: 'Overview & Telemetry',
                icon: <Activity className="w-4 h-4" />,
                children: [
                  {
                    id: 'overall',
                    label: 'Overall Health',
                    icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />,
                  },
                  {
                    id: 'database',
                    label: 'Database (Prisma)',
                    icon: <Database className="w-3.5 h-3.5 text-sky-500" />,
                  },
                  {
                    id: 'tunnel',
                    label: 'Cloudflare Tunnel',
                    icon: <Globe className="w-3.5 h-3.5 text-amber-500" />,
                  },
                  {
                    id: 'linda',
                    label: 'Linda WhatsApp',
                    icon: <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />,
                  },
                  {
                    id: 'dh2',
                    label: 'DH2 Inventory & Queue',
                    icon: <Activity className="w-3.5 h-3.5 text-red-500" />,
                  },
                  {
                    id: 'memory',
                    label: 'Memory (RSS / Heap)',
                    icon: <Cpu className="w-3.5 h-3.5 text-purple-500" />,
                  },
                ],
              },
              {
                id: 'tui',
                label: 'TUI Console',
                icon: <Terminal className="w-4 h-4" />,
                children: [
                  {
                    id: 'tui-server',
                    label: 'White Caves Server (:5001)',
                    icon: <Activity className="w-3.5 h-3.5 text-emerald-500" />,
                  },
                  {
                    id: 'tui-crm',
                    label: 'CRM Frontend (:3000)',
                    icon: <Activity className="w-3.5 h-3.5 text-sky-500" />,
                  },
                  {
                    id: 'tui-web',
                    label: 'Public Web Portal (:3001)',
                    icon: <Globe className="w-3.5 h-3.5 text-indigo-500" />,
                  },
                  {
                    id: 'tui-aegis',
                    label: 'Aegis Control UI (:3333)',
                    icon: <Cpu className="w-3.5 h-3.5 text-purple-500" />,
                  },
                  {
                    id: 'tui-tunnel',
                    label: 'Cloudflare Tunnel',
                    icon: <Globe className="w-3.5 h-3.5 text-amber-500" />,
                  },
                ],
              },
              {
                id: 'stream',
                label: 'Live Socket.io Telemetry Stream',
                icon: <Server className="w-4 h-4" />,
              },
            ]}
          />
        )}
        <div className="flex-1 min-w-0">
          <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            {error && (
              <div className="mb-4 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
                {error}
              </div>
            )}
            {activeTab === 'tui' ? (
              <TuiConsoleTab
                snapshot={snapshot}
                apiLatencyMs={apiLatencyMs}
                loading={loading}
                socketConnected={socketConnected}
                logs={logs}
                onClearLogs={clearLogs}
                onRefreshTelemetry={() => fetchTelemetry(true)}
                selectedServiceId={selectedServiceId}
              />
            ) : activeTab === 'stream' ? (
              <ServerStatusStreamSection socketConnected={socketConnected} logs={logs} />
            ) : (
              <ServerStatusOverviewSection
                snapshot={snapshot}
                loading={loading}
                summary={summary}
                selectedMetricId={selectedMetricId}
              />
            )}
          </main>
        </div>
        {!isRightCollapsed && <ExecutiveAIVSCodeSidebar onToggleCollapse={toggleRightSidebar} />}
      </div>
    </div>
  );
};

export default ServerStatusPage;
