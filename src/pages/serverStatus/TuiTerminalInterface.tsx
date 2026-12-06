// src/pages/serverStatus/TuiTerminalInterface.tsx
import React, { useRef, useState } from 'react';
import { Terminal } from 'lucide-react';
import type { TuiCommandEntry } from './tuiConsole.types';

interface TuiTerminalInterfaceProps {
  isConfidential: boolean;
  executing: boolean;
  historyEntries: TuiCommandEntry[];
  onExecuteCommand: (command: string) => void;
}

const QUICK_KEYS = ['9', '1', '2', '3', '4', '5', '0', '00', 'status', 'help'] as const;

export const TuiTerminalInterface: React.FC<TuiTerminalInterfaceProps> = React.memo(
  ({ isConfidential, executing, historyEntries, onExecuteCommand }) => {
    const [input, setInput] = useState('');
    const [cmdHistory, setCmdHistory] = useState<string[]>([]);
    const [historyIdx, setHistoryIdx] = useState(-1);
    const inputRef = useRef<HTMLInputElement | null>(null);

    const submit = (raw: string) => {
      const cmd = raw.trim();
      if (!cmd || executing || !isConfidential) return;
      setCmdHistory(prev => [cmd, ...prev.slice(0, 29)]);
      setHistoryIdx(-1);
      setInput('');
      onExecuteCommand(cmd);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submit(input);
      } else if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
        e.preventDefault();
        const next = Math.min(historyIdx + 1, cmdHistory.length - 1);
        setHistoryIdx(next);
        setInput(cmdHistory[next] ?? '');
      } else if (e.key === 'ArrowDown' && historyIdx >= 0) {
        e.preventDefault();
        const next = historyIdx - 1;
        setHistoryIdx(next);
        setInput(next < 0 ? '' : (cmdHistory[next] ?? ''));
      }
    };

    return (
      <section className="rounded-xl border border-slate-200 bg-white text-slate-900 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-mono">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <Terminal className="w-4 h-4 text-[#EF4444]" />
            <span>White Caves Server Terminal</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_KEYS.map(k => (
              <button
                key={k}
                type="button"
                disabled={!isConfidential || executing}
                onClick={() => submit(k)}
                className="px-2 py-0.5 rounded border border-slate-200 bg-white text-slate-700 hover:border-[#EF4444] hover:text-[#EF4444] disabled:opacity-45"
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 overflow-y-auto bg-white p-4 font-mono text-xs space-y-2">
          {historyEntries.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1 text-[11px]">
              <div className="font-bold text-[#EF4444]">
                ┌─ WHITE CAVES REAL ESTATE LLC — AEGIS V6.0 SOVEREIGN TUI ─────────────────────────┐
              </div>
              <div className="text-sky-700">
                │ KEYPAD [HOME]: [1] WhatsApp [2] Campaigns [3] Server | [4] Reconnect [5] Pause [6]
                Resume [7] Retry [8] ErrLogs [9] White Caves │
              </div>
              <div className="text-slate-500">
                │ NAV: [0] Back [00] Home | Type digit(s) or command (status, help) + Enter │
              </div>
              <div className="font-bold text-[#EF4444]">
                └──────────────────────────────────────────────────────────────────────────────────┘
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-slate-900 font-semibold">
                <span className="text-emerald-600">PS C:\WhiteCaves\Server&gt;</span>{' '}
                {historyEntries[0].command}
              </div>
              <pre className="whitespace-pre-wrap text-slate-800 p-3 rounded-lg border border-slate-200 bg-slate-50">
                {historyEntries[0].output}
              </pre>
            </div>
          )}
        </div>

        <div
          className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-xs cursor-text"
          onClick={() => inputRef.current?.focus()}
        >
          <span className="text-[#EF4444] font-semibold shrink-0">PS C:\WhiteCaves\Server&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!isConfidential}
            placeholder={
              isConfidential
                ? 'Enter command or keypad digit (e.g. 9)...'
                : 'Locked (MD clearance required)'
            }
            className="flex-1 bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>
      </section>
    );
  }
);

TuiTerminalInterface.displayName = 'TuiTerminalInterface';
