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
import { CANONICAL_PORTS } from '../../shared/contracts/ports.constants';
import { deriveTelemetrySummary, formatUptime } from './serverStatus/serverStatus.fp';
import { TuiConsoleTab } from './serverStatus/TuiConsoleTab';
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
  const [activeTab, setActiveTab] = useState<ServerStatusTab>('overview');

  const summary = deriveTelemetrySummary(snapshot);
  const commitSha = typeof __GIT_SHA__ !== 'undefined' ? __GIT_SHA__ : 'dev';
  const appVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <ExecutiveTopNavbar sticky={true} homeRoute="/dashboard" />

      {/* Live Telemetry Header Strip */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
              <span
                className={`h-2 w-2 rounded-full ${
                  error ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'
                }`}
              />
              {summary.tunnelHost}
            </span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-600 dark:text-slate-300">
              Latency:{' '}
              <strong className="text-slate-900 dark:text-white">
                {apiLatencyMs !== null ? `${apiLatencyMs} ms` : '—'}
              </strong>
            </span>
            <span className="text-slate-400">|</span>
            <span
              className={`px-2 py-0.5 rounded font-semibold ${
                summary.tunnelConnected
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
              }`}
            >
              {summary.tunnelConnected ? 'http2 · 200 OK' : '530 / STANDALONE'}
            </span>
            <span
              className={`px-2 py-0.5 rounded font-semibold ${
                snapshot?.status === 'PASS' || snapshot?.status === 'OK'
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-red-500/10 text-red-600 dark:text-red-400'
              }`}
            >
              :{CANONICAL_PORTS.server} {snapshot?.status ?? (loading ? 'CHECKING' : 'OFFLINE')}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              v{appVersion} · {commitSha}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:border-red-500 text-slate-700 dark:text-slate-200 transition-colors"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-red-500" />
              <span>Dashboard</span>
            </Link>
            <button
              type="button"
              onClick={() => void fetchTelemetry(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white font-semibold disabled:opacity-60 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Symmetrical Split Terminal Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {error && (
          <div className="mb-4 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="mb-5 flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'overview'
                ? 'bg-red-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-red-500'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Overview & Telemetry</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tui')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'tui'
                ? 'bg-red-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-red-500'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>TUI Console</span>
          </button>
        </div>

        {activeTab === 'tui' ? (
          <TuiConsoleTab
            snapshot={snapshot}
            apiLatencyMs={apiLatencyMs}
            loading={loading}
            socketConnected={socketConnected}
            logs={logs}
            onClearLogs={clearLogs}
            onRefreshTelemetry={() => fetchTelemetry(true)}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Left Pane: Server Stats & Controls */}
            <section className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Overall Health</span>
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="text-xl font-bold">
                    {snapshot?.status ?? (loading ? 'Loading…' : 'OFFLINE')}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Uptime: {snapshot ? formatUptime(snapshot.uptimeSeconds) : '—'}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Database (Prisma)</span>
                    <Database className="w-4 h-4 text-sky-500" />
                  </div>
                  <div className="text-xl font-bold">{summary.dbStatus}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    Latency: {summary.dbLatency !== null ? `${summary.dbLatency} ms` : '—'}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Cloudflare Tunnel</span>
                    <Globe className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="text-xl font-bold">
                    {snapshot?.tunnel?.status ?? 'STANDALONE'}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{summary.tunnelHost}</div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Linda WhatsApp</span>
                    <MessageSquare className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="text-xl font-bold">{snapshot?.linda?.status ?? 'CHECKING'}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    {summary.connectedSims}/{summary.totalSims} SIMs connected
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>DH2 Inventory & Queue</span>
                    <Activity className="w-4 h-4 text-red-500" />
                  </div>
                  <div className="text-xl font-bold">{summary.dh2Units} units</div>
                  <div className="text-xs text-slate-500 mt-1">
                    {summary.queued} queued · {summary.paused ? 'PAUSED' : 'ACTIVE'}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Memory (RSS / Heap)</span>
                    <Cpu className="w-4 h-4 text-purple-500" />
                  </div>
                  <div className="text-xl font-bold">{summary.rssMb} MB</div>
                  <div className="text-xs text-slate-500 mt-1">Heap used: {summary.heapMb} MB</div>
                </div>
              </div>
            </section>

            {/* Right Pane: Real-Time Telemetry Log Stream */}
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950/60">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Terminal className="w-4 h-4 text-red-500" />
                  <span>Live Socket.io Telemetry Stream</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-mono px-2 py-0.5 rounded ${
                    socketConnected
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-amber-500/15 text-amber-400'
                  }`}
                >
                  <Server className="w-3 h-3" />
                  {socketConnected ? 'CONNECTED' : 'CONNECTING'}
                </span>
              </div>

              <div className="p-3 h-[420px] overflow-y-auto font-mono text-xs space-y-1.5">
                {logs.length === 0 ? (
                  <div className="text-slate-400 py-8 text-center">
                    Waiting for live telemetry events...
                  </div>
                ) : (
                  logs.map(entry => (
                    <div
                      key={entry.id}
                      className="flex items-start gap-2 rounded px-2 py-1 hover:bg-slate-800/60"
                    >
                      <span className="text-slate-500 shrink-0">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </span>
                      <span className="text-red-400 shrink-0">
                        [{entry.source ?? entry.channel ?? 'sys'}]
                      </span>
                      <span className="text-slate-200 break-all">{entry.message}</span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default ServerStatusPage;
