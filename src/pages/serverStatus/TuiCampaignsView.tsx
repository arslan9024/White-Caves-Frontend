// src/pages/serverStatus/TuiCampaignsView.tsx
import React from 'react';
import { MessageSquare, Play, Radio, RefreshCw } from 'lucide-react';
import type { AegisHealthSnapshot } from './serverStatus.fp';
import { TuiWhatsAppFleetCard } from './TuiWhatsAppFleetCard';
import { TuiLindaCampaignsPanel } from './TuiLindaCampaignsPanel';

interface TuiCampaignsViewProps {
  snapshot: AegisHealthSnapshot | null;
  isConfidential: boolean;
  executing: boolean;
  activeSubView?: string;
  onExecuteCommand: (command: string) => void;
}

export const TuiCampaignsView: React.FC<TuiCampaignsViewProps> = React.memo(
  ({ snapshot, isConfidential, executing, activeSubView = 'tui-campaigns', onExecuteCommand }) => {
    const lindaStatus = snapshot?.linda?.status ?? 'UNKNOWN';
    const dh2Queued = snapshot?.dh2?.campaignQueueCount ?? 0;

    if (activeSubView === 'whatsapp-fleet') {
      return (
        <TuiWhatsAppFleetCard
          snapshot={snapshot}
          isConfidential={isConfidential}
          executing={executing}
          onExecuteCommand={onExecuteCommand}
        />
      );
    }

    if (activeSubView === 'linda-campaigns') {
      return (
        <TuiLindaCampaignsPanel
          snapshot={snapshot}
          isConfidential={isConfidential}
          executing={executing}
          onExecuteCommand={onExecuteCommand}
        />
      );
    }

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold">
                <MessageSquare className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
                <span>LINDA WHATSAPP ENGINE</span>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400">
                {lindaStatus}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Control Linda WhatsApp campaign dispatch, session health, and manual reconnects.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!isConfidential || executing}
                onClick={() => onExecuteCommand('linda status')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-[#E31E24] disabled:opacity-45"
              >
                <RefreshCw className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                <span>Check Linda Status</span>
              </button>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold">
                <Radio className="w-4 h-4 text-purple-500 dark:text-purple-400" />
                <span>DH2 CAMPAIGN WORKFLOWS</span>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                Queued: {dh2Queued}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Trigger or inspect DH2 Part 1 / Part 6 campaign queues from the Sovereign TUI.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!isConfidential || executing}
                onClick={() => onExecuteCommand('dh2 queue')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-[#E31E24] disabled:opacity-45"
              >
                <Play className="w-3.5 h-3.5 text-[#E31E24]" />
                <span>Inspect DH2 Queue</span>
              </button>
            </div>
          </section>
        </div>

        <TuiWhatsAppFleetCard
          snapshot={snapshot}
          isConfidential={isConfidential}
          executing={executing}
          onExecuteCommand={onExecuteCommand}
        />

        <TuiLindaCampaignsPanel
          snapshot={snapshot}
          isConfidential={isConfidential}
          executing={executing}
          onExecuteCommand={onExecuteCommand}
        />
      </div>
    );
  }
);
