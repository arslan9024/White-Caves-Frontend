// src/pages/serverStatus/TuiCommandBar.tsx
import React, { useState } from 'react';
import { CornerDownLeft, Lock, Play, ShieldAlert, Terminal } from 'lucide-react';
import { TUI_QUICK_ACTIONS } from './tuiConsole.fp';
import type { TuiCommandEntry } from './tuiConsole.types';

interface TuiCommandBarProps {
  isConfidential: boolean;
  executing: boolean;
  historyEntries: TuiCommandEntry[];
  onExecuteCommand: (command: string) => void;
}

export const TuiCommandBar: React.FC<TuiCommandBarProps> = ({
  isConfidential,
  executing,
  historyEntries,
  onExecuteCommand,
}) => {
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);

  const submitCommand = (rawCommand: string) => {
    const trimmed = rawCommand.trim();
    if (!trimmed || executing || !isConfidential) return;
    setCommandHistory(prev => [trimmed, ...prev.slice(0, 29)]);
    setHistoryIdx(-1);
    setInput('');
    onExecuteCommand(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitCommand(input);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIdx = Math.min(historyIdx + 1, commandHistory.length - 1);
      setHistoryIdx(nextIdx);
      setInput(commandHistory[nextIdx] ?? '');
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
        return;
      }
      const nextIdx = historyIdx - 1;
      setHistoryIdx(nextIdx);
      setInput(commandHistory[nextIdx] ?? '');
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white text-slate-900 p-4 space-y-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold">
          <Terminal className="w-4 h-4 text-red-500" />
          <span>SOVEREIGN COMMAND BAR</span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
            ENTER-CONFIRMED · AEG-051
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {TUI_QUICK_ACTIONS.map(action => (
            <button
              key={action.id}
              type="button"
              disabled={!isConfidential || executing}
              title={action.description}
              onClick={() => submitCommand(action.command)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-mono border border-slate-700 bg-slate-800 hover:border-red-500 hover:text-white text-slate-200 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              <Play className="w-3 h-3 text-red-400" />
              <span>{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {!isConfidential && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-300 font-mono">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            AEG-051 Clearance Gate: CONFIDENTIAL (Floor 13 MD) clearance required to execute TUI
            commands.
          </span>
        </div>
      )}

      <div className="flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 focus-within:border-red-500">
        {isConfidential ? (
          <span className="text-red-500 font-mono text-xs font-bold shrink-0">aegis&gt;</span>
        ) : (
          <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        )}
        <input
          type="text"
          value={input}
          disabled={!isConfidential || executing}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isConfidential
              ? 'Type command (e.g. aegis health) and press Enter… (↑/↓ history)'
              : 'Locked — CONFIDENTIAL clearance required'
          }
          className="w-full bg-transparent text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none disabled:cursor-not-allowed"
        />
        <button
          type="button"
          disabled={!isConfidential || executing || !input.trim()}
          onClick={() => submitCommand(input)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-mono font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition-colors shrink-0"
        >
          <CornerDownLeft className="w-3.5 h-3.5" />
          <span>{executing ? 'Running…' : 'Run'}</span>
        </button>
      </div>

      {historyEntries.length > 0 && (
        <div className="max-h-40 overflow-y-auto space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-800">
          {historyEntries.map(item => (
            <div key={item.id} className="border-b border-slate-900 pb-1.5 last:border-none">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-red-400">$ {item.command}</span>
                <span
                  className={
                    item.status === 'OK'
                      ? 'text-emerald-400'
                      : item.status === 'BLOCKED'
                        ? 'text-amber-400'
                        : 'text-red-400'
                  }
                >
                  {item.status} · {new Date(item.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <pre className="mt-0.5 text-slate-200 whitespace-pre-wrap break-words">
                {item.output}
              </pre>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
