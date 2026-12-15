// src/pages/ServerStatusPage.tsx
import React, { Suspense, lazy } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Cpu,
  Database,
  FolderTree,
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
import { GlobalBreadcrumbBar } from '../components/navigation/GlobalBreadcrumbBar';
import { useSidebarToggles } from './dashboard/ModernDashboardPage.logic';
import { CANONICAL_PORTS } from '../../shared/contracts/ports.constants';
import { deriveTelemetrySummary } from './serverStatus/serverStatus.fp';
import { TuiConsoleTab } from './serverStatus/TuiConsoleTab';
import {
  ServerStatusOverviewSection,
  ServerStatusStreamSection,
} from './serverStatus/ServerStatusOverview';
import { useServerStatus } from './serverStatus/useServerStatus';
import { LINDA_NINA_DRAWER_ITEM, LindaNinaSection } from './serverStatus/LindaNinaSection';
import { ObjectTreeView } from './serverStatus/ObjectTreeView';
import './ServerStatusPage.css';

const RoleApprovalQueue = lazy(
  () => import('../features/admin/components/approvals/RoleApprovalQueue')
);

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
  const location = useLocation();
  const navigate = useNavigate();

  const segments = location.pathname
    .replace(/^\/(server-status|status-server)\/?/, '')
    .split('/')
    .filter(Boolean);
  const section = segments[0] ?? 'overview';
  const subId = segments[1] ?? null;
  const childId = segments[2] ?? null;

  const activeTab: ServerStatusTab | 'stream' | 'role-approvals' | 'linda-nina' | 'objects' =
    section === 'tui-console' || section === 'tui'
      ? 'tui'
      : section === 'stream'
        ? 'stream'
        : section === 'role-approvals'
          ? 'role-approvals'
          : section === 'linda-nina'
            ? 'linda-nina'
            : section === 'objects'
              ? 'objects'
              : 'overview';
  const selectedMetricId = activeTab === 'overview' ? subId : null;
  const selectedServiceId = activeTab === 'tui' ? (childId ?? subId) : null;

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
      <GlobalBreadcrumbBar onNavigate={navigate} />
      <div className="flex flex-1 min-h-0">
        {!isLeftCollapsed && (
          <ExecutiveVSCodeSidebar
            publicOfficeOnly={true}
            activePublicItemId={
              activeTab === 'tui'
                ? (selectedServiceId ?? 'tui')
                : activeTab === 'stream'
                  ? 'stream'
                  : activeTab === 'role-approvals'
                    ? 'role-approvals'
                    : activeTab === 'linda-nina'
                      ? subId
                        ? `linda-nina-${subId}`
                        : 'linda-nina'
                      : activeTab === 'objects'
                        ? 'objects'
                        : (selectedMetricId ?? 'overview')
            }
            onSelectPublicItem={id => {
              if (id === 'aicc-sanctum') {
                navigate('/aicc-sanctum');
              } else if (id === 'tui') {
                navigate('/server-status/tui-console');
              } else if (id === 'stream') {
                navigate('/server-status/stream');
              } else if (id === 'role-approvals') {
                navigate('/server-status/role-approvals');
              } else if (id === 'objects') {
                navigate('/server-status/objects');
              } else if (id === 'linda-nina') {
                navigate('/server-status/linda-nina/inbox');
              } else if (id.startsWith('linda-nina-')) {
                navigate(`/server-status/linda-nina/${id.replace('linda-nina-', '')}`);
              } else if (
                id === 'whatsapp-fleet' ||
                id === 'linda-campaigns' ||
                id === 'live-campaign-monitor' ||
                id === 'campaign-results'
              ) {
                navigate(`/server-status/tui-console/tui-campaigns/${id}`);
              } else if (id.startsWith('tui-')) {
                navigate(`/server-status/tui-console/${id}`);
              } else if (id === 'overview') {
                navigate('/server-status/overview');
              } else {
                navigate(`/server-status/overview/${id}`);
              }
            }}
            publicDrawerItems={[
              {
                id: 'overview',
                label: 'Overview & Telemetry',
                icon: <Activity className="w-4 h-4" />,
                children: [
                  {
                    id: 'aicc-sanctum',
                    label: 'AICC-Sanctum',
                    icon: <ShieldCheck className="w-3.5 h-3.5 text-[#E31E24]" />,
                  },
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
                    id: 'tui-workbench',
                    label: 'Split Workbench',
                    icon: <Terminal className="w-3.5 h-3.5 text-emerald-500" />,
                  },
                  {
                    id: 'tui-logs',
                    label: 'Nodemon & Runtime Logs',
                    icon: <Activity className="w-3.5 h-3.5 text-sky-500" />,
                  },
                  {
                    id: 'tui-campaigns',
                    label: 'Campaign & Linda Feed',
                    icon: <MessageSquare className="w-3.5 h-3.5 text-purple-500" />,
                    children: [
                      {
                        id: 'whatsapp-fleet',
                        label: 'WhatsApp Fleet Live',
                        icon: <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />,
                      },
                      {
                        id: 'linda-campaigns',
                        label: 'Linda & DH2 Campaigns',
                        icon: <Activity className="w-3.5 h-3.5 text-amber-500" />,
                      },
                      {
                        id: 'live-campaign-monitor',
                        label: 'Live Campaign Monitor',
                        icon: <Activity className="w-3.5 h-3.5 text-emerald-500" />,
                      },
                      {
                        id: 'campaign-results',
                        label: 'Campaign Results',
                        icon: <Activity className="w-3.5 h-3.5 text-sky-500" />,
                      },
                    ],
                  },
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
                  {
                    id: 'tui-command-bar',
                    label: 'Sovereign Command Bar',
                    icon: <Terminal className="w-3.5 h-3.5 text-red-500" />,
                  },
                ],
              },
              {
                id: 'stream',
                label: 'Live Socket.io Telemetry Stream',
                icon: <Server className="w-4 h-4" />,
              },
              {
                id: 'role-approvals',
                label: 'Role Approvals',
                icon: <ShieldCheck className="w-4 h-4 text-amber-500" />,
              },
              LINDA_NINA_DRAWER_ITEM,
              {
                id: 'objects',
                label: 'Discovered Objects (SSOT)',
                icon: <FolderTree className="w-4 h-4 text-[#EF4444]" />,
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
              <div className="space-y-6">
                <ServerStatusStreamSection socketConnected={socketConnected} logs={logs} />
                <TuiConsoleTab
                  snapshot={snapshot}
                  apiLatencyMs={apiLatencyMs}
                  loading={loading}
                  socketConnected={socketConnected}
                  logs={logs}
                  onClearLogs={clearLogs}
                  onRefreshTelemetry={() => fetchTelemetry(true)}
                  selectedServiceId="tui-command-bar"
                />
              </div>
            ) : activeTab === 'linda-nina' ? (
              <LindaNinaSection subId={subId} socketConnected={socketConnected} />
            ) : activeTab === 'objects' ? (
              <ObjectTreeView />
            ) : activeTab === 'role-approvals' ? (
              <Suspense
                fallback={
                  <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
                    Loading role approval queue...
                  </div>
                }
              >
                <RoleApprovalQueue />
              </Suspense>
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
        {!isRightCollapsed && <ExecutiveAIVSCodeSidebar />}
      </div>
    </div>
  );
};

export default ServerStatusPage;
