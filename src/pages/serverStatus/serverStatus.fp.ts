export interface AegisHealthSnapshot {
  status: 'OK' | 'PASS' | 'DEGRADED' | string;
  service?: string;
  timestamp: string;
  uptimeSeconds: number;
  rssMemoryMb?: number;
  heapUsedMb?: number;
  memory?: {
    rssMb: number;
    heapUsedMb: number;
    heapTotalMb?: number;
  };
  dbStatus?: 'CONNECTED' | 'DEGRADED' | string;
  prismaLatencyMs?: number;
  database?: {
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
  dh2ActiveUnits?: number;
  campaignQueue?: {
    activeCount: number;
    masterCampaignPaused: boolean;
  };
  dh2?: {
    activeAvailableUnits?: number;
    campaignQueueCount?: number;
    masterCampaignPaused?: boolean;
  };
}

export interface TelemetryLogEntry {
  id: string;
  source?: string;
  channel?: string;
  level?: string;
  severity?: string;
  message: string;
  timestamp: string;
}

export function formatUptime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${rem}s`;
  if (m > 0) return `${m}m ${rem}s`;
  return `${rem}s`;
}

export function deriveTelemetrySummary(snapshot: AegisHealthSnapshot | null) {
  const dbStatus = snapshot?.dbStatus ?? snapshot?.database?.status ?? 'UNKNOWN';
  const dbLatency = snapshot?.prismaLatencyMs ?? snapshot?.database?.latencyMs ?? null;
  const rssMb = snapshot?.rssMemoryMb ?? snapshot?.memory?.rssMb ?? 0;
  const heapMb = snapshot?.heapUsedMb ?? snapshot?.memory?.heapUsedMb ?? 0;
  const tunnelConnected = snapshot?.tunnel?.status === 'CONNECTED';
  const tunnelHost = snapshot?.tunnel?.publicHost ?? 'server.whitecaves.com';
  const lindaConnected = snapshot?.linda?.status === 'CONNECTED';
  const connectedSims = snapshot?.linda?.connectedSims ?? 0;
  const totalSims = snapshot?.linda?.totalSims ?? 0;
  const dh2Units = snapshot?.dh2ActiveUnits ?? snapshot?.dh2?.activeAvailableUnits ?? 0;
  const queued = snapshot?.campaignQueue?.activeCount ?? snapshot?.dh2?.campaignQueueCount ?? 0;
  const paused =
    snapshot?.campaignQueue?.masterCampaignPaused ?? snapshot?.dh2?.masterCampaignPaused ?? false;

  return {
    dbStatus,
    dbLatency,
    rssMb,
    heapMb,
    tunnelConnected,
    tunnelHost,
    lindaConnected,
    connectedSims,
    totalSims,
    dh2Units,
    queued,
    paused,
  };
}
