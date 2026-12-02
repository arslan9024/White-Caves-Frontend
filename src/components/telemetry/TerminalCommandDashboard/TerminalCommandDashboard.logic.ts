/**
 * TerminalCommandDashboard.logic.ts
 * Hook managing Socket.IO /telemetry events, DH2 Part 1 controls, and split resizing.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import {
  DEFAULT_DH2_TEMPLATE,
  INITIAL_KPI_STATS,
  type CampaignKpiStats,
  type InboundFeedItem,
} from './TerminalCommandDashboard.data';
import {
  filterTerminalLogs,
  type LogChannelTab,
  type TerminalLogItem,
} from './terminalCommandDashboard.fp';

export function useTerminalCommandDashboard(apiBaseUrl = '') {
  const [leftWidthPct, setLeftWidthPct] = useState(42);
  const [kpi, setKpi] = useState<CampaignKpiStats>(INITIAL_KPI_STATS);
  const [inboundFeed, setInboundFeed] = useState<InboundFeedItem[]>([]);
  const [logs, setLogs] = useState<TerminalLogItem[]>([]);
  const [activeTab, setActiveTab] = useState<LogChannelTab>('All');
  const [severities, setSeverities] = useState({ INFO: true, WARN: true, ERROR: true });
  const [autoScrollLock, setAutoScrollLock] = useState(true);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [pacingSeconds, setPacingSeconds] = useState(45);
  const [batchLimit, setBatchLimit] = useState(20);
  const [overrideQuietHours, setOverrideQuietHours] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [templateText, setTemplateText] = useState(DEFAULT_DH2_TEMPLATE);
  const [cliInput, setCliInput] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const appendLog = useCallback((entry: Omit<TerminalLogItem, 'id' | 'timestamp'>) => {
    setLogs(prev => [
      ...prev.slice(-249),
      {
        ...entry,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
      },
    ]);
  }, []);

  useEffect(() => {
    const socket = io(`${apiBaseUrl}/telemetry`, { transports: ['websocket', 'polling'] });
    socket.on('stats:campaign', (data: Partial<CampaignKpiStats>) => {
      setKpi(prev => ({ ...prev, ...data }));
    });
    socket.on('feed:inbound', (item: InboundFeedItem) => {
      setInboundFeed(prev => [item, ...prev].slice(0, 50));
      setKpi(prev => ({ ...prev, replied: prev.replied + 1 }));
    });
    socket.on('log:output', (entry: TerminalLogItem) => {
      setLogs(prev => [...prev.slice(-249), entry]);
    });
    socket.on('telemetry:log', (entry: TerminalLogItem) => {
      setLogs(prev => (prev.some(l => l.id === entry.id) ? prev : [...prev.slice(-249), entry]));
    });
    return () => {
      socket.disconnect();
    };
  }, [apiBaseUrl]);

  const runCampaignAction = useCallback(
    async (
      action: 'dry_run' | 'launch' | 'pause' | 'retry_failed' | 'diagnose' | 'resume',
      partOverride?: '1' | '6'
    ) => {
      setIsBusy(true);
      try {
        const part = partOverride || '1';
        const endpoint =
          action === 'diagnose'
            ? `${apiBaseUrl}/api/campaigns/dh2/diagnose?parts=1,6`
            : action === 'resume'
              ? `${apiBaseUrl}/api/campaigns/dh2/${part}/resume`
              : `${apiBaseUrl}/api/campaigns/dh2/${part}/retry-failed`;
        const method = action === 'diagnose' ? 'GET' : 'POST';
        const res = await fetch(endpoint, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body:
            method === 'POST'
              ? JSON.stringify({
                  dryRun: action === 'dry_run',
                  overrideQuietHours: action === 'dry_run',
                })
              : undefined,
        });
        const json = await res.json();
        appendLog({
          severity: res.ok ? 'INFO' : 'ERROR',
          channel: 'DH2 Campaign Queue',
          message: `Action "${action}" completed (${res.status})`,
          payload: json?.data ?? json,
        });
      } catch (err) {
        appendLog({
          severity: 'ERROR',
          channel: 'DH2 Campaign Queue',
          message: err instanceof Error ? err.message : 'Campaign action failed',
        });
      } finally {
        setIsBusy(false);
      }
    },
    [apiBaseUrl, appendLog]
  );

  const submitCliCommand = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const cmd = cliInput.trim();
      if (!cmd) return;
      appendLog({ severity: 'INFO', channel: 'All', message: `$ ${cmd}` });
      if (cmd === 'diagnose' || cmd === 'diagnose part1') void runCampaignAction('diagnose', '1');
      else if (cmd === 'diagnose part6') void runCampaignAction('diagnose', '6');
      else if (cmd === 'retry-failed' || cmd === 'retry part1')
        void runCampaignAction('retry_failed', '1');
      else if (cmd === 'retry part6') void runCampaignAction('retry_failed', '6');
      else if (cmd === 'resume' || cmd === 'resume part1') void runCampaignAction('resume', '1');
      else if (cmd === 'resume part6') void runCampaignAction('resume', '6');
      else if (cmd === 'dry-run') void runCampaignAction('dry_run');
      setCliInput('');
    },
    [appendLog, cliInput, runCampaignAction]
  );

  const filteredLogs = useMemo(() => {
    const base = filterTerminalLogs(logs, activeTab, severities);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      l => l.message.toLowerCase().includes(q) || l.channel.toLowerCase().includes(q)
    );
  }, [logs, activeTab, severities, searchQuery]);

  const clearLogs = useCallback(() => {
    setLogs([]);
    setSelectedLogId(null);
  }, []);

  const selectedLog = useMemo(
    () => logs.find(l => l.id === selectedLogId) ?? null,
    [logs, selectedLogId]
  );

  return {
    leftWidthPct,
    setLeftWidthPct,
    kpi,
    inboundFeed,
    filteredLogs,
    activeTab,
    setActiveTab,
    severities,
    setSeverities,
    autoScrollLock,
    setAutoScrollLock,
    selectedLog,
    setSelectedLogId,
    pacingSeconds,
    setPacingSeconds,
    batchLimit,
    setBatchLimit,
    overrideQuietHours,
    setOverrideQuietHours,
    searchQuery,
    setSearchQuery,
    clearLogs,
    templateText,
    setTemplateText,
    cliInput,
    setCliInput,
    isBusy,
    runCampaignAction,
    submitCliCommand,
  };
}
