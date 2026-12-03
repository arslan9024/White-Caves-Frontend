// src/pages/serverStatus/TuiLogViewer.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownCircle, Check, Copy, Filter, Terminal, Trash2 } from 'lucide-react';
import type { TelemetryLogEntry } from './serverStatus.fp';
import { filterTelemetryLogs, normalizeLogService, normalizeLogSeverity } from './tuiConsole.fp';
import type { TuiServiceFilter, TuiSeverityFilter } from './tuiConsole.types';

interface TuiLogViewerProps {
  logs: TelemetryLogEntry[];
  socketConnected: boolean;
  onClearLogs: () => void;
}

const SEVERITY_OPTIONS: TuiSeverityFilter[] = ['ALL', 'INFO', 'WARN', 'ERROR'];
const SERVICE_OPTIONS: TuiServiceFilter[] = ['ALL', 'SERVER', 'TUNNEL', 'LINDA', 'DB', 'AEGIS'];

const SEVERITY_STYLE: Record<'INFO' | 'WARN' | 'ERROR', string> = {
  INFO: 'text-emerald-400',
  WARN: 'text-amber-400',
  ERROR: 'text-red-400 font-semibold',
};

export const TuiLogViewer: React.FC<TuiLogViewerProps> = ({
  logs,
  socketConnected,
  onClearLogs,
}) => {
  const [severity, setSeverity] = useState<TuiSeverityFilter>('ALL');
  const [service, setService] = useState<TuiServiceFilter>('ALL');
  const [autoScroll, setAutoScroll] = useState(true);
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const filteredLogs = useMemo(
    () => filterTelemetryLogs(logs, severity, service),
    [logs, severity, service]
  );

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [filteredLogs, autoScroll]);

  const handleCopy = async () => {
    const text = filteredLogs
      .map(
        entry =>
          `[${new Date(entry.timestamp).toLocaleTimeString()}] [${normalizeLogSeverity(entry)}] [${normalizeLogService(entry)}] ${entry.message}`
      )
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in non-secure context
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-950 text-slate-100 shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-800 bg-slate-900/90">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold">
          <Terminal className="w-4 h-4 text-red-500" />
          <span>TUI TELEMETRY STREAM</span>
          <span
            className={`px-2 py-0.5 rounded text-[10px] ${
              socketConnected
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-amber-500/15 text-amber-400'
            }`}
          >
            {socketConnected ? 'LIVE' : 'CONNECTING'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <div className="inline-flex items-center gap-1 text-slate-400">
            <Filter className="w-3.5 h-3.5" />
            <select
              aria-label="Filter by severity"
              value={severity}
              onChange={e => setSeverity(e.target.value as TuiSeverityFilter)}
              className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-200 focus:outline-none focus:border-red-500"
            >
              {SEVERITY_OPTIONS.map(opt => (
                <option key={opt} value={opt}>
                  SEV: {opt}
                </option>
              ))}
            </select>
          </div>

          <select
            aria-label="Filter by service"
            value={service}
            onChange={e => setService(e.target.value as TuiServiceFilter)}
            className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-200 focus:outline-none focus:border-red-500"
          >
            {SERVICE_OPTIONS.map(opt => (
              <option key={opt} value={opt}>
                SVC: {opt}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setAutoScroll(prev => !prev)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded border transition-colors ${
              autoScroll
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                : 'border-slate-700 bg-slate-800 text-slate-400'
            }`}
          >
            <ArrowDownCircle className="w-3.5 h-3.5" />
            <span>Auto-scroll</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-700 bg-slate-800 hover:border-slate-500 text-slate-200 transition-colors"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={onClearLogs}
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-700 bg-slate-800 hover:border-red-500 text-slate-300 hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="p-3 h-[340px] overflow-y-auto font-mono text-xs space-y-1">
        {filteredLogs.length === 0 ? (
          <div className="text-slate-500 py-10 text-center">
            No telemetry events match current filter ({severity} / {service}).
          </div>
        ) : (
          filteredLogs.map(entry => {
            const sev = normalizeLogSeverity(entry);
            const svc = normalizeLogService(entry);
            return (
              <div
                key={entry.id}
                className="flex items-start gap-2 rounded px-2 py-1 hover:bg-slate-900/90"
              >
                <span className="text-slate-500 shrink-0">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </span>
                <span className={`shrink-0 w-12 ${SEVERITY_STYLE[sev]}`}>[{sev}]</span>
                <span className="text-sky-400 shrink-0">[{svc}]</span>
                <span className="text-slate-200 break-all">{entry.message}</span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
