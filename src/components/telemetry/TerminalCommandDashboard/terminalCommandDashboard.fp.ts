/**
 * terminalCommandDashboard.fp.ts
 * Pure FP helpers for Terminal & Command Dashboard (AEG-046, AEG-043-P).
 * Zero I/O imports.
 */

export type LogSeverity = 'INFO' | 'WARN' | 'ERROR' | 'GUARDRAIL';
export type LogChannelTab = 'All' | 'DH2 Part 1' | 'DH2 Part 6' | 'WhatsApp Engine' | 'Guardrails';

export interface TerminalLogItem {
  id: string;
  timestamp: string;
  severity: LogSeverity;
  channel: string;
  message: string;
  payload?: Record<string, unknown>;
}

const CHANNEL_MAP: Record<Exclude<LogChannelTab, 'All'>, string[]> = {
  'DH2 Part 1': ['DH2 Campaign Queue', 'DH2 Part 1'],
  'DH2 Part 6': ['DH2 Part 6', 'part6', 'part-6'],
  'WhatsApp Engine': ['WhatsApp Engine'],
  Guardrails: ['AI Guardrails', 'Guardrails'],
};

export function filterTerminalLogs(
  logs: TerminalLogItem[],
  activeTab: LogChannelTab,
  severities: Record<'INFO' | 'WARN' | 'ERROR', boolean>
): TerminalLogItem[] {
  return logs.filter(item => {
    const normalizedSev = item.severity === 'GUARDRAIL' ? 'WARN' : item.severity;
    if (!severities[normalizedSev]) return false;
    if (activeTab === 'All') return true;
    return CHANNEL_MAP[activeTab].includes(item.channel);
  });
}

export function maskSensitiveJson(payload?: Record<string, unknown>): string {
  if (!payload) return '{}';
  const raw = JSON.stringify(payload, null, 2);
  // Mask phone numbers & tokens per AEG-043-P
  return raw
    .replace(/(\+?\d{3})\d{4,7}(\d{2})/g, '$1****$2')
    .replace(/(token|secret|password|key)"\s*:\s*"[^"]+"/gi, '$1": "***MASKED***"');
}

export function formatNextSendEta(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return 'Ready';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}
