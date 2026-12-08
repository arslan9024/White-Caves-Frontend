import { useEffect, useMemo, useState } from 'react';
import {
  buildDiagnosticBundle,
  filterTelemetryLogs,
  type TelemetryLogEntry,
  type TelemetrySeverity,
  type TerminalTab,
} from './LiveOpsTerminal.fp';

export interface CampaignQueueState {
  campaignId: string;
  sent: number;
  total: number;
  etaSeconds: number;
  paused: boolean;
}

export function useLiveOpsTerminal() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TerminalTab>('All Logs');
  const [severities, setSeverities] = useState<Set<TelemetrySeverity>>(
    () => new Set(['INFO', 'WARN', 'ERROR', 'GUARDRAIL'])
  );
  const [regexQuery, setRegexQuery] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [copiedBundle, setCopiedBundle] = useState(false);
  const [logs, setLogs] = useState<TelemetryLogEntry[]>([
    {
      id: 'boot-1',
      timestamp: new Date().toISOString(),
      severity: 'INFO',
      channel: 'WhatsApp Engine',
      message: 'Telemetry stream initialized for :5000/telemetry (AEG-043-P active)',
    },
  ]);
  const [campaign, setCampaign] = useState<CampaignQueueState>({
    campaignId: 'camp-damac-hills-2',
    sent: 0,
    total: 0,
    etaSeconds: 0,
    paused: false,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && (e.key === '`' || e.key === '~')) {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let active = true;
    const pollHealth = async () => {
      try {
        const res = await fetch('/api/aegis/health');
        if (!res.ok || !active) return;
        const data = await res.json();
        const p1 = data?.dh2?.part1;
        if (p1) {
          const total = (p1.sent ?? 0) + (p1.failed ?? 0) + (p1.queued ?? 0);
          setCampaign(prev => ({
            ...prev,
            sent: p1.sent ?? prev.sent,
            total: total > 0 ? total : prev.total,
            paused: p1.status === 'paused',
          }));
        }
      } catch {
        // Non-blocking telemetry poll
      }
    };
    void pollHealth();
    const timer = isOpen ? setInterval(() => void pollHealth(), 10000) : undefined;
    return () => {
      active = false;
      if (timer) clearInterval(timer);
    };
  }, [isOpen]);

  const toggleSeverity = (sev: TelemetrySeverity) => {
    setSeverities(prev => {
      const next = new Set(prev);
      if (next.has(sev)) next.delete(sev);
      else next.add(sev);
      return next;
    });
  };

  const pauseAllOutreach = async () => {
    setCampaign(prev => ({ ...prev, paused: true }));
    try {
      await fetch('/api/campaigns/dh2/pause', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ part: '1' }),
      });
    } catch {
      // Non-blocking kill-switch fallback
    }
    setLogs(prev => [
      ...prev,
      {
        id: `pause-${Date.now()}`,
        timestamp: new Date().toISOString(),
        severity: 'GUARDRAIL',
        channel: 'DH2 Campaign Queue',
        message: 'EMERGENCY KILL-SWITCH: PAUSE ALL outreach triggered by MD.',
      },
    ]);
  };

  const copyDiagnosticBundle = async () => {
    const bundle = buildDiagnosticBundle(logs, campaign);
    await navigator.clipboard?.writeText(bundle).catch(() => {});
    setCopiedBundle(true);
    setTimeout(() => setCopiedBundle(false), 2000);
  };

  const filteredLogs = useMemo(
    () => filterTelemetryLogs(logs, activeTab, severities, regexQuery),
    [logs, activeTab, severities, regexQuery]
  );

  return {
    isOpen,
    setIsOpen,
    activeTab,
    setActiveTab,
    severities,
    toggleSeverity,
    regexQuery,
    setRegexQuery,
    autoScroll,
    setAutoScroll,
    copiedBundle,
    campaign,
    filteredLogs,
    pauseAllOutreach,
    copyDiagnosticBundle,
  };
}
