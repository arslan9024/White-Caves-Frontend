import React from 'react';
import { Terminal, PauseOctagon, Copy, Lock, Unlock, X } from 'lucide-react';
import {
  formatEtaSeconds,
  maskTelemetryPayload,
  type TelemetrySeverity,
  type TerminalTab,
} from './LiveOpsTerminal.fp';
import { useLiveOpsTerminal } from './LiveOpsTerminal.logic';

const TABS: TerminalTab[] = [
  'All Logs',
  'WhatsApp Engine',
  'DH2 Campaign Queue',
  'AI Guardrails',
  'Quick Commands',
];

const SEVERITIES: TelemetrySeverity[] = ['INFO', 'WARN', 'ERROR', 'GUARDRAIL'];

export const LiveOpsTerminal: React.FC = () => {
  const {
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
  } = useLiveOpsTerminal();

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        data-testid="live-ops-terminal-toggle"
        className="fixed bottom-3 end-3 z-40 flex items-center gap-2 rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white shadow-lg border border-slate-700 hover:border-[#E31E24]"
      >
        <Terminal className="h-4 w-4 text-[#E31E24]" />
        <span>Live Ops Terminal (Ctrl+~)</span>
      </button>
    );
  }

  const pct = campaign.total > 0 ? Math.round((campaign.sent / campaign.total) * 100) : 0;

  return (
    <section
      data-testid="live-ops-terminal-drawer"
      className="fixed inset-x-0 bottom-0 z-50 h-80 bg-[#0F172A] text-white border-t-2 border-[#E31E24] flex flex-col shadow-2xl"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#1E293B] border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-[#E31E24]" />
          <span className="text-xs font-bold tracking-wide uppercase">AEGIS Live Ops Terminal</span>
          <span className="text-[11px] text-slate-300">
            DH2: {campaign.sent}/{campaign.total} ({pct}%) · ETA{' '}
            {formatEtaSeconds(campaign.etaSeconds)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={pauseAllOutreach}
            className="flex items-center gap-1 rounded bg-[#E31E24] px-2.5 py-1 text-xs font-bold text-white hover:bg-red-700"
          >
            <PauseOctagon className="h-3.5 w-3.5" />
            <span>PAUSE ALL</span>
          </button>
          <button
            type="button"
            onClick={copyDiagnosticBundle}
            className="flex items-center gap-1 rounded bg-slate-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-600"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>{copiedBundle ? 'Copied!' : 'Copy Diagnostic Bundle'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAutoScroll(v => !v)}
            className="rounded bg-slate-700 p-1.5 text-slate-200 hover:bg-slate-600"
            title="Toggle auto-scroll"
          >
            {autoScroll ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded bg-slate-700 p-1.5 text-slate-200 hover:bg-slate-600"
            aria-label="Close Live Ops Terminal"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-1.5 bg-[#0F172A] border-b border-slate-800">
        <div className="flex items-center gap-1">
          {TABS.map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-2.5 py-1 rounded text-xs font-medium ${
                activeTab === tab ? 'bg-[#E31E24] text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {SEVERITIES.map(sev => (
            <button
              key={sev}
              type="button"
              onClick={() => toggleSeverity(sev)}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                severities.has(sev)
                  ? 'border-[#E31E24] bg-slate-800 text-white'
                  : 'border-slate-700 text-slate-500'
              }`}
            >
              {sev}
            </button>
          ))}
          <input
            type="text"
            value={regexQuery}
            onChange={e => setRegexQuery(e.target.value)}
            placeholder="Regex filter..."
            className="rounded bg-[#1E293B] border border-slate-700 px-2 py-0.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#E31E24]"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 font-mono text-xs space-y-1">
        {filteredLogs.map(entry => {
          const masked = maskTelemetryPayload(entry.payload);
          return (
            <div
              key={entry.id}
              className="flex items-start gap-2 border-b border-slate-800/60 pb-1"
            >
              <span className="text-slate-500 shrink-0">{entry.timestamp.slice(11, 19)}</span>
              <span className="font-bold text-[#E31E24] shrink-0">[{entry.severity}]</span>
              <span className="text-slate-400 shrink-0">[{entry.channel}]</span>
              <span className="text-slate-100">{entry.message}</span>
              {masked && (
                <code className="text-[11px] text-slate-400">{JSON.stringify(masked)}</code>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
