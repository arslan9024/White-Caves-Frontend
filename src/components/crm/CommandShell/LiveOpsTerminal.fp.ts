export type TelemetrySeverity = 'INFO' | 'WARN' | 'ERROR' | 'GUARDRAIL';

export type TerminalTab =
  'All Logs' | 'WhatsApp Engine' | 'DH2 Campaign Queue' | 'AI Guardrails' | 'Quick Commands';

export interface TelemetryLogEntry {
  id: string;
  timestamp: string;
  severity: TelemetrySeverity;
  channel: string;
  message: string;
  payload?: Record<string, unknown>;
}

const PII_KEYS = new Set([
  'doorNumber',
  'plotNumber',
  'sdNumber',
  'municipalityNo',
  'dewaPremiseNo',
  'landlordPhone',
  'landlordEmail',
]);

export function maskTelemetryPayload(
  payload?: Record<string, unknown>
): Record<string, unknown> | undefined {
  if (!payload) return undefined;
  const masked: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(payload)) {
    masked[k] = PII_KEYS.has(k) ? '••••••' : v;
  }
  return masked;
}

export function filterTelemetryLogs(
  logs: TelemetryLogEntry[],
  tab: TerminalTab,
  severities: Set<TelemetrySeverity>,
  regexQuery: string
): TelemetryLogEntry[] {
  let compiled: RegExp | null = null;
  if (regexQuery.trim()) {
    try {
      compiled = new RegExp(regexQuery.trim(), 'i');
    } catch {
      compiled = null;
    }
  }

  return logs.filter(entry => {
    if (tab !== 'All Logs' && tab !== 'Quick Commands' && entry.channel !== tab) {
      return false;
    }
    if (severities.size > 0 && !severities.has(entry.severity)) {
      return false;
    }
    if (compiled && !compiled.test(entry.message) && !compiled.test(entry.channel)) {
      return false;
    }
    return true;
  });
}

export function formatEtaSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0s';
  const mins = Math.floor(seconds / 60);
  const rem = Math.round(seconds % 60);
  return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
}

export function buildDiagnosticBundle(
  logs: TelemetryLogEntry[],
  campaignProgress: { sent: number; total: number; paused: boolean }
): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      aegisVersion: 'V6.0',
      campaignProgress,
      recentLogs: logs.slice(-50).map(l => ({
        ...l,
        payload: maskTelemetryPayload(l.payload),
      })),
    },
    null,
    2
  );
}
