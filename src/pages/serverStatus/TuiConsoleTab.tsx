// src/pages/serverStatus/TuiConsoleTab.tsx
import React, { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { getApiUrl } from '../../config/constants';
import { useAppSelector } from '../../store/hooks';
import { useTheme } from '../../context/ThemeContext';
import type { AegisHealthSnapshot, TelemetryLogEntry } from './serverStatus.fp';
import { TuiCampaignsView } from './TuiCampaignsView';
import { TuiCommandBar } from './TuiCommandBar';
import { TuiTerminalInterface } from './TuiTerminalInterface';
import { TuiLogViewer } from './TuiLogViewer';
import { TuiServiceMatrix } from './TuiServiceMatrix';
import { TuiWorkbenchView } from './TuiWorkbenchView';
import { deriveServiceMatrix } from './tuiConsole.fp';
import type { TuiCommandEntry } from './tuiConsole.types';

interface TuiConsoleTabProps {
  snapshot: AegisHealthSnapshot | null;
  apiLatencyMs: number | null;
  loading: boolean;
  socketConnected: boolean;
  logs: TelemetryLogEntry[];
  onClearLogs: () => void;
  onRefreshTelemetry: () => Promise<void>;
  selectedServiceId?: string | null;
}

export const TuiConsoleTab: React.FC<TuiConsoleTabProps> = ({
  snapshot,
  apiLatencyMs,
  loading,
  socketConnected,
  logs,
  onClearLogs,
  onRefreshTelemetry,
  selectedServiceId = null,
}) => {
  const { dataClassification } = useTheme();
  const userRole = useAppSelector(state => state.auth?.user?.role);
  const normalizedRole = typeof userRole === 'string' ? userRole.toUpperCase() : '';
  const isMdRole =
    normalizedRole === 'MANAGING_DIRECTOR' || normalizedRole === 'MD' || normalizedRole === 'ADMIN';
  const isConfidential =
    dataClassification === 'CONFIDENTIAL' ||
    isMdRole ||
    (typeof window !== 'undefined' && window.location.hostname === 'localhost');
  const [executing, setExecuting] = useState(false);
  const [historyEntries, setHistoryEntries] = useState<TuiCommandEntry[]>([]);

  const serviceMatrix = useMemo(() => {
    const all = deriveServiceMatrix(snapshot, apiLatencyMs, loading);
    if (!selectedServiceId) return all;
    const filtered = all.filter(
      s => s.id === selectedServiceId || `tui-${s.id}` === selectedServiceId
    );
    return filtered.length > 0 ? filtered : all;
  }, [snapshot, apiLatencyMs, loading, selectedServiceId]);

  const handleExecuteCommand = async (command: string) => {
    if (!isConfidential) {
      setHistoryEntries(prev => [
        {
          id: `${Date.now()}`,
          command,
          output: 'BLOCKED: AEG-051 CONFIDENTIAL clearance required.',
          status: 'BLOCKED',
          timestamp: new Date().toISOString(),
        },
        ...prev.slice(0, 19),
      ]);
      return;
    }

    setExecuting(true);
    try {
      const apiMatch = /^(GET|POST)\s+(\/api\/.+)$/i.exec(command.trim());
      const targetUrl = apiMatch
        ? getApiUrl(apiMatch[2].replace(/^\/api\//, ''))
        : getApiUrl('system/tui/execute');
      const method = apiMatch ? apiMatch[1].toUpperCase() : 'POST';

      const res = await fetch(targetUrl, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        ...(method === 'POST' && !apiMatch ? { body: JSON.stringify({ command }) } : {}),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        output?: string;
        message?: string;
      };
      if (!res.ok) {
        throw new Error(payload.message ?? `Command failed (${res.status})`);
      }
      setHistoryEntries(prev => [
        {
          id: `${Date.now()}`,
          command,
          output:
            payload.output ??
            (apiMatch ? JSON.stringify(payload, null, 2) : 'Command dispatched to AEGIS mesh.'),
          status: 'OK',
          timestamp: new Date().toISOString(),
        },
        ...prev.slice(0, 19),
      ]);
      await onRefreshTelemetry();
    } catch (err) {
      setHistoryEntries(prev => [
        {
          id: `${Date.now()}`,
          command,
          output: err instanceof Error ? err.message : 'Command execution failed',
          status: 'ERROR',
          timestamp: new Date().toISOString(),
        },
        ...prev.slice(0, 19),
      ]);
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="space-y-5">
      {selectedServiceId !== 'tui-command-bar' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-mono text-slate-800 shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className={`w-4 h-4 ${isConfidential ? 'text-emerald-600' : 'text-amber-600'}`}
            />
            <span>
              AEG-051 Clearance:{' '}
              <strong className={isConfidential ? 'text-emerald-600' : 'text-amber-600'}>
                {dataClassification}
              </strong>
            </span>
          </div>
          <span className="text-slate-500">
            {isConfidential
              ? 'MD Floor 13 Sovereign TUI Unlocked'
              : 'Read-only telemetry mode (CONFIDENTIAL required for commands)'}
          </span>
        </div>
      )}

      {selectedServiceId === null || selectedServiceId === 'tui-workbench' ? (
        <TuiWorkbenchView
          isConfidential={isConfidential}
          executing={executing}
          historyEntries={historyEntries}
          logs={logs}
          socketConnected={socketConnected}
          onClearLogs={onClearLogs}
          onExecuteCommand={cmd => void handleExecuteCommand(cmd)}
        />
      ) : selectedServiceId === 'tui-logs' ? (
        <TuiLogViewer logs={logs} socketConnected={socketConnected} onClearLogs={onClearLogs} />
      ) : selectedServiceId === 'tui-campaigns' ||
        selectedServiceId === 'whatsapp-fleet' ||
        selectedServiceId === 'linda-campaigns' ||
        selectedServiceId === 'live-campaign-monitor' ||
        selectedServiceId === 'campaign-results' ? (
        <TuiCampaignsView
          snapshot={snapshot}
          isConfidential={isConfidential}
          executing={executing}
          activeSubView={selectedServiceId}
          onExecuteCommand={cmd => void handleExecuteCommand(cmd)}
        />
      ) : selectedServiceId === 'tui-command-bar' ? (
        <>
          <TuiTerminalInterface
            isConfidential={isConfidential}
            executing={executing}
            historyEntries={historyEntries}
            onExecuteCommand={cmd => void handleExecuteCommand(cmd)}
          />
          <TuiLogViewer logs={logs} socketConnected={socketConnected} onClearLogs={onClearLogs} />
        </>
      ) : (
        <>
          <TuiServiceMatrix items={serviceMatrix} />
          <TuiLogViewer logs={logs} socketConnected={socketConnected} onClearLogs={onClearLogs} />
          <TuiCommandBar
            isConfidential={isConfidential}
            executing={executing}
            historyEntries={historyEntries}
            onExecuteCommand={cmd => void handleExecuteCommand(cmd)}
          />
        </>
      )}
    </div>
  );
};
