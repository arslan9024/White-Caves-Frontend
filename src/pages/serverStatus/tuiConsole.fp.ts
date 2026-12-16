// src/pages/serverStatus/tuiConsole.fp.ts
import { formatUptime, type AegisHealthSnapshot, type TelemetryLogEntry } from './serverStatus.fp';
import type {
  ServiceMatrixItem,
  TuiQuickAction,
  TuiServiceFilter,
  TuiSeverityFilter,
} from './tuiConsole.types';

export const TUI_QUICK_ACTIONS: readonly TuiQuickAction[] = [
  {
    id: 'keypad-1-health',
    label: '[1] Server & AEGIS Health',
    command: 'GET /api/aegis/health',
    description: 'Check backend API and AEGIS engine health',
  },
  {
    id: 'keypad-2-fleet',
    label: '[2] WhatsApp Fleet Status',
    command: 'GET /api/whatsapp/fleet/health',
    description: 'Inspect live WhatsApp SIM connection states',
  },
  {
    id: 'keypad-3-recover',
    label: '[3] Recover Master SIM',
    command: 'POST /api/whatsapp/fleet/master/recover',
    description: 'Trigger recovery/reconnect for Master SIM',
  },
  {
    id: 'health',
    label: '[6a] AEGIS Health',
    command: 'aegis health',
    description: 'Run sovereign health & telemetry check',
  },
  {
    id: 'gates',
    label: '[6b] AEGIS Gates',
    command: 'aegis gates',
    description: 'Verify AEGIS security & diff-risk gates',
  },
  {
    id: 'scan',
    label: '[6c] AEGIS Scan',
    command: 'aegis scan',
    description: 'Trigger cross-repo static & contract scan',
  },
  {
    id: 'restart-pm2',
    label: '[6d] Restart PM2/Tunnel',
    command: 'pm2 restart all --update-env',
    description: 'Reload PM2 workers & Cloudflare Tunnel',
  },
];

export function normalizeLogSeverity(entry: TelemetryLogEntry): 'INFO' | 'WARN' | 'ERROR' {
  const raw = (entry.severity ?? entry.level ?? 'INFO').toUpperCase();
  if (raw.includes('ERR') || raw.includes('CRIT') || raw.includes('FAIL')) return 'ERROR';
  if (raw.includes('WARN')) return 'WARN';
  return 'INFO';
}

export function normalizeLogService(entry: TelemetryLogEntry): TuiServiceFilter {
  const raw = (entry.source ?? entry.channel ?? 'SERVER').toUpperCase();
  if (raw.includes('TUNNEL') || raw.includes('CLOUDFLARE')) return 'TUNNEL';
  if (raw.includes('LINDA') || raw.includes('WHATSAPP')) return 'LINDA';
  if (raw.includes('DB') || raw.includes('PRISMA')) return 'DB';
  if (raw.includes('AEGIS')) return 'AEGIS';
  return 'SERVER';
}

export function filterTelemetryLogs(
  logs: TelemetryLogEntry[],
  severity: TuiSeverityFilter,
  service: TuiServiceFilter
): TelemetryLogEntry[] {
  return logs.filter(entry => {
    const matchesSeverity = severity === 'ALL' || normalizeLogSeverity(entry) === severity;
    const matchesService = service === 'ALL' || normalizeLogService(entry) === service;
    return matchesSeverity && matchesService;
  });
}

import { CANONICAL_PORTS } from '../../../shared/contracts/ports.constants';

export function deriveServiceMatrix(
  snapshot: AegisHealthSnapshot | null,
  apiLatencyMs: number | null,
  loading: boolean
): ServiceMatrixItem[] {
  const serverOk = snapshot?.status === 'OK' || snapshot?.status === 'PASS';
  const tunnelConnected = snapshot?.tunnel?.status === 'CONNECTED';
  const uptimeLabel = snapshot ? formatUptime(snapshot.uptimeSeconds) : '—';

  return [
    {
      id: 'server',
      label: 'White Caves Server',
      portLabel: `:${CANONICAL_PORTS.server}`,
      status: loading && !snapshot ? 'CHECKING' : serverOk ? 'ONLINE' : 'OFFLINE',
      latencyMs: apiLatencyMs,
      uptimeLabel,
      detail: snapshot?.service ?? 'Express + Prisma API',
    },
    {
      id: 'frontend',
      label: 'CRM Frontend',
      portLabel: ':3000',
      status: 'ONLINE',
      latencyMs: 0,
      uptimeLabel: 'Active Session',
      detail: 'React + Vite Sovereign UI',
    },
    {
      id: 'web',
      label: 'Public Web Portal',
      portLabel: ':3001',
      status: serverOk ? 'ONLINE' : 'DEGRADED',
      latencyMs: apiLatencyMs !== null ? apiLatencyMs + 4 : null,
      uptimeLabel,
      detail: 'Next.js SEO & /careers',
    },
    {
      id: 'aegis-ui',
      label: 'Aegis Control UI',
      portLabel: ':3333',
      status: serverOk ? 'ONLINE' : 'DEGRADED',
      latencyMs: apiLatencyMs !== null ? apiLatencyMs + 2 : null,
      uptimeLabel,
      detail: 'AEGIS V6.0 Mesh Console',
    },
    {
      id: 'tunnel',
      label: 'Cloudflare Tunnel',
      portLabel: 'http2',
      status: tunnelConnected ? 'ONLINE' : snapshot ? 'DEGRADED' : 'CHECKING',
      latencyMs: tunnelConnected ? apiLatencyMs : null,
      uptimeLabel,
      detail: snapshot?.tunnel?.publicHost ?? 'server.whitecaves.com',
    },
  ];
}
