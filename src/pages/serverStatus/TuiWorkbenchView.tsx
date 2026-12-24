// src/pages/serverStatus/TuiWorkbenchView.tsx
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, Keyboard, Play, RefreshCw, ShieldCheck, Terminal } from 'lucide-react';
import type { TelemetryLogEntry } from './serverStatus.fp';
import { TuiCommandBar } from './TuiCommandBar';
import { TuiLogViewer } from './TuiLogViewer';
import { TUI_QUICK_ACTIONS } from './tuiConsole.fp';
import type { TuiCommandEntry } from './tuiConsole.types';

interface TuiWorkbenchViewProps {
  isConfidential: boolean;
  executing: boolean;
  historyEntries: TuiCommandEntry[];
  logs: TelemetryLogEntry[];
  socketConnected: boolean;
  onClearLogs: () => void;
  onExecuteCommand: (command: string) => void;
}

const KEYPAD_SHORTCUTS = [
  { key: '1', label: 'WhatsApp', command: '1' },
  { key: '2', label: 'Campaigns', command: '2' },
  { key: '3', label: 'Server', command: '3' },
  { key: '4', label: 'Reconnect WA', command: '4' },
  { key: '5', label: 'Pause All', command: '5' },
  { key: '6', label: 'Resume All', command: '6' },
  { key: '7', label: 'Retry', command: '7' },
  { key: '8', label: 'ErrLogs', command: '8' },
  { key: '9', label: 'White Caves', command: '9' },
] as const;

export const TuiWorkbenchView: React.FC<TuiWorkbenchViewProps> = React.memo(
  ({
    isConfidential,
    executing,
    historyEntries,
    logs,
    socketConnected,
    onClearLogs,
    onExecuteCommand,
  }) => {
    const navigate = useNavigate();

    const handleKeypadOrCommand = (cmd: string) => {
      const trimmed = cmd.trim();
      if (trimmed === '0') {
        navigate(-1);
        return;
      }
      if (trimmed === '00') {
        navigate('/dashboard/server-status/overview');
        return;
      }
      onExecuteCommand(trimmed);
    };
    const deduplicatedLogs = useMemo(() => {
      const out: TelemetryLogEntry[] = [];
      for (const entry of logs) {
        const prev = out[out.length - 1];
        if (prev && prev.message === entry.message && prev.source === entry.source) {
          continue;
        }
        out.push(entry);
      }
      return out;
    }, [logs]);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 space-y-4">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold">
                <Keyboard className="w-4 h-4 text-[#E31E24]" />
                <span>KEYPAD INPUT CONTROLS</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                HYBRID TUI
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {KEYPAD_SHORTCUTS.map(item => (
                <button
                  key={item.key}
                  type="button"
                  disabled={!isConfidential || executing}
                  onClick={() => handleKeypadOrCommand(item.command)}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-left text-xs font-mono hover:border-[#E31E24] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-slate-200 dark:bg-slate-800 text-[#E31E24] font-bold">
                      {item.key}
                    </span>
                    <span className="text-slate-800 dark:text-slate-200">{item.label}</span>
                  </span>
                  <Play className="w-3 h-3 text-slate-400 shrink-0" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleKeypadOrCommand('0')}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-left text-xs font-mono hover:border-[#E31E24] transition-colors"
              >
                <span className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-slate-200 dark:bg-slate-800 text-amber-600 dark:text-amber-400 font-bold">
                    0
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">Back</span>
                </span>
                <ArrowLeft className="w-3 h-3 text-slate-400 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => handleKeypadOrCommand('00')}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-left text-xs font-mono hover:border-[#E31E24] transition-colors"
              >
                <span className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-slate-200 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 font-bold">
                    00
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">Home</span>
                </span>
                <Home className="w-3 h-3 text-slate-400 shrink-0" />
              </button>
            </div>

            <div className="pt-1 flex flex-wrap gap-1.5">
              {TUI_QUICK_ACTIONS.map(action => (
                <button
                  key={action.id}
                  type="button"
                  disabled={!isConfidential || executing}
                  title={action.description}
                  onClick={() => onExecuteCommand(action.command)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-[#E31E24] disabled:opacity-45"
                >
                  <RefreshCw className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                  <span>{action.label}</span>
                </button>
              ))}
            </div>
          </section>

          <TuiCommandBar
            isConfidential={isConfidential}
            executing={executing}
            historyEntries={historyEntries}
            onExecuteCommand={handleKeypadOrCommand}
          />
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-mono text-slate-700 dark:text-slate-300 shadow-sm">
            <span className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
              <span>DEDUPLICATED OUTPUT &amp; RUNTIME STREAM</span>
            </span>
            <span className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
              <span>{deduplicatedLogs.length} unique lines</span>
            </span>
          </div>

          <TuiLogViewer
            logs={deduplicatedLogs}
            socketConnected={socketConnected}
            onClearLogs={onClearLogs}
          />
        </div>
      </div>
    );
  }
);
