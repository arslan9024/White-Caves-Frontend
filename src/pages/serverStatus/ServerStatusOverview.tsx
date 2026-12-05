import React from 'react';
import {
  Activity,
  Cpu,
  Database,
  Globe,
  MessageSquare,
  Server,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { formatUptime, type AegisHealthSnapshot, type TelemetryLogEntry } from './serverStatus.fp';

export interface TelemetrySummary {
  readonly dbStatus: string;
  readonly dbLatency: number | null;
  readonly tunnelHost: string;
  readonly connectedSims: number;
  readonly totalSims: number;
  readonly dh2Units: number;
  readonly queued: number;
  readonly paused: boolean;
  readonly rssMb: number;
  readonly heapMb: number;
}

export const ServerStatusStreamSection: React.FC<{
  socketConnected: boolean;
  logs: TelemetryLogEntry[];
}> = ({ socketConnected, logs }) => (
  <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100 shadow-sm overflow-hidden">
    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950/60">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Terminal className="w-4 h-4 text-red-500" />
        <span>Live Socket.io Telemetry Stream</span>
      </div>
      <span
        className={`inline-flex items-center gap-1.5 text-xs font-mono px-2 py-0.5 rounded ${
          socketConnected ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'
        }`}
      >
        <Server className="w-3 h-3" />
        {socketConnected ? 'CONNECTED' : 'CONNECTING'}
      </span>
    </div>

    <div className="p-3 h-[420px] overflow-y-auto font-mono text-xs space-y-1.5">
      {logs.length === 0 ? (
        <div className="text-slate-400 py-8 text-center">Waiting for live telemetry events...</div>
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
);

export const ServerStatusOverviewSection: React.FC<{
  snapshot: AegisHealthSnapshot | null;
  loading: boolean;
  summary: TelemetrySummary;
  selectedMetricId: string | null;
}> = ({ snapshot, loading, summary, selectedMetricId }) => (
  <section className="space-y-4">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {(!selectedMetricId || selectedMetricId === 'overall') && (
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
      )}

      {(!selectedMetricId || selectedMetricId === 'database') && (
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
      )}

      {(!selectedMetricId || selectedMetricId === 'tunnel') && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span>Cloudflare Tunnel</span>
            <Globe className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-xl font-bold">{snapshot?.tunnel?.status ?? 'STANDALONE'}</div>
          <div className="text-xs text-slate-500 mt-1">{summary.tunnelHost}</div>
        </div>
      )}

      {(!selectedMetricId || selectedMetricId === 'linda') && (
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
      )}

      {(!selectedMetricId || selectedMetricId === 'dh2') && (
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
      )}

      {(!selectedMetricId || selectedMetricId === 'memory') && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span>Memory (RSS / Heap)</span>
            <Cpu className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-xl font-bold">{summary.rssMb} MB</div>
          <div className="text-xs text-slate-500 mt-1">Heap used: {summary.heapMb} MB</div>
        </div>
      )}
    </div>
  </section>
);
