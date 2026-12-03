// src/pages/ServerStatusPage.tsx
import React, { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import {
  Activity,
  Database,
  Globe,
  MessageSquare,
  RefreshCw,
  Server,
  ShieldCheck,
  Cpu,
  Terminal,
} from 'lucide-react';
import { getApiUrl } from '../config/constants';
import './ServerStatusPage.css';

interface AegisHealthSnapshot {
  status: 'OK' | 'DEGRADED' | string;
  service?: string;
  timestamp: string;
  uptimeSeconds: number;
  memory: {
    rssMb: number;
    heapUsedMb: number;
    heapTotalMb?: number;
  };
  database: {
    status: 'CONNECTED' | 'DEGRADED' | string;
    latencyMs: number;
  };
  tunnel?: {
    status: 'CONNECTED' | 'STANDALONE' | string;
    publicHost?: string;
    viaCloudflared?: boolean;
  };
  linda?: {
    status: 'CONNECTED' | 'QR_REQUIRED' | 'DISCONNECTED' | string;
    connectedSims: number;
    totalSims: number;
  };
  dh2?: {
    activeAvailableUnits: number;
    campaignQueueCount: number;
    masterCampaignPaused: boolean;
  };
}

interface TelemetryLogEntry {
  id: string;
  source?: string;
  level?: string;
  message: string;
  timestamp: string;
}

const ServerStatusPage: React.FC = () => {
  const [snapshot, setSnapshot] = useState<AegisHealthSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [logs, setLogs] = useState<TelemetryLogEntry[]>([]);

  const fetchTelemetry = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await fetch(getApiUrl('aegis/health'), {
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error(`Telemetry request failed (${res.status})`);
      }
      const data = (await res.json()) as AegisHealthSnapshot;
      setSnapshot(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchTelemetry();
    const timer = window.setInterval(() => {
      void fetchTelemetry();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [fetchTelemetry]);

  useEffect(() => {
    const baseUrl = getApiUrl('').replace(/\/api\/?$/, '');
    const socket = io(`${baseUrl}/telemetry`, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });
    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));
    const appendLog = (entry: TelemetryLogEntry) => {
      setLogs(prev =>
        prev.some(item => item.id === entry.id) ? prev : [...prev.slice(-99), entry]
      );
    };
    socket.on('log:output', appendLog);
    socket.on('telemetry:log', appendLog);
    return () => {
      socket.disconnect();
    };
  }, []);

  if (loading && !snapshot) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-slate-950 text-slate-200">
        <div className="flex items-center gap-3 text-sm font-medium">
          <RefreshCw className="w-4 h-4 animate-spin text-red-500" />
          <span>Loading White Caves Server telemetry...</span>
        </div>
      </div>
    );
  }

  const isHealthy = snapshot?.status === 'OK';
  const dbOk = snapshot?.database?.status === 'CONNECTED';
  const tunnelOk = Boolean(snapshot?.tunnel?.viaCloudflared);
  const lindaOk = snapshot?.linda?.status === 'CONNECTED';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-wide text-white">
                WHITE CAVES SERVER TELEMETRY
              </h1>
              <p className="text-xs text-slate-400">
                AEG-043-P privacy-masked · Admin-protected live status
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                isHealthy
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'
                  : 'bg-red-950 text-red-300 border border-red-700/50'
              }`}
            >
              {snapshot?.status ?? 'UNKNOWN'}
            </span>
            <button
              type="button"
              onClick={() => void fetchTelemetry(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </header>

        {error && (
          <div className="rounded-xl bg-red-950/60 border border-red-700/60 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Database className="w-4 h-4 text-red-500" />
              <span>Database</span>
            </div>
            <div className="text-base font-semibold text-white">
              <span className={dbOk ? 'text-emerald-400' : 'text-red-400'}>
                {snapshot?.database?.status ?? 'UNKNOWN'}
              </span>{' '}
              <span className="text-xs text-slate-400 font-normal">
                ({snapshot?.database?.latencyMs ?? 0}ms)
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Globe className="w-4 h-4 text-red-500" />
              <span>Cloudflare Tunnel</span>
            </div>
            <div className="text-base font-semibold text-white">
              <span className={tunnelOk ? 'text-emerald-400' : 'text-amber-400'}>
                {snapshot?.tunnel?.status ?? 'STANDALONE'}
              </span>
              {snapshot?.tunnel?.publicHost && (
                <span className="ml-2 text-xs text-slate-400 font-normal">
                  {snapshot.tunnel.publicHost}
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <MessageSquare className="w-4 h-4 text-red-500" />
              <span>Linda WhatsApp</span>
            </div>
            <div className="text-base font-semibold text-white">
              <span className={lindaOk ? 'text-emerald-400' : 'text-amber-400'}>
                {snapshot?.linda?.status ?? 'DISCONNECTED'}
              </span>{' '}
              <span className="text-xs text-slate-400 font-normal">
                ({snapshot?.linda?.connectedSims ?? 0}/{snapshot?.linda?.totalSims ?? 0} SIMs)
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Activity className="w-4 h-4 text-red-500" />
              <span>DH2 Inventory & Queue</span>
            </div>
            <div className="text-sm font-semibold text-white">
              {snapshot?.dh2?.activeAvailableUnits ?? 0} units ·{' '}
              {snapshot?.dh2?.campaignQueueCount ?? 0} queued ·{' '}
              <span
                className={
                  snapshot?.dh2?.masterCampaignPaused ? 'text-amber-400' : 'text-emerald-400'
                }
              >
                {snapshot?.dh2?.masterCampaignPaused ? 'PAUSED' : 'ACTIVE'}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <ShieldCheck className="w-4 h-4 text-red-500" />
              <span>Uptime</span>
            </div>
            <div className="text-base font-semibold text-white">
              {snapshot?.uptimeSeconds ?? 0}s
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Cpu className="w-4 h-4 text-red-500" />
              <span>Memory (RSS / Heap)</span>
            </div>
            <div className="text-base font-semibold text-white">
              {snapshot?.memory?.rssMb ?? 0} MB / {snapshot?.memory?.heapUsedMb ?? 0} MB
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <Terminal className="w-4 h-4 text-red-500" />
              <span>Live Socket.io Telemetry Stream</span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                socketConnected
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              {socketConnected ? 'STREAMING' : 'CONNECTING'}
            </span>
          </div>
          <div className="h-44 overflow-y-auto rounded-xl bg-slate-950 border border-slate-800 p-3 font-mono text-xs text-slate-300 space-y-1">
            {logs.length === 0 ? (
              <div className="text-slate-500">Waiting for live telemetry events...</div>
            ) : (
              logs.map(entry => (
                <div key={entry.id} className="leading-relaxed">
                  <span className="text-slate-500">[{entry.timestamp}]</span>{' '}
                  {entry.source && <span className="text-red-400">[{entry.source}]</span>}{' '}
                  <span>{entry.message}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <footer className="text-xs text-slate-500 pt-2">
          Last updated: {snapshot?.timestamp ?? '—'}
        </footer>
      </div>
    </div>
  );
};

export default ServerStatusPage;
