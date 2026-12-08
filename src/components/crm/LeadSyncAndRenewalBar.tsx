import React from 'react';
import { RefreshCw, ShieldCheck, Users } from 'lucide-react';

export type AgentFilter = 'ALL' | 'DAISY' | 'CHELSEA' | 'MARY' | 'CLARA' | 'LINDA' | 'NINA' | 'JEN_WANG';

export type Dh2StageFilter =
  | 'ALL'
  | 'STAGE_1_RERA_100_90_WINDOW'
  | 'STAGE_1_MISSING_EJARI_CHECKIN'
  | 'STAGE_2_DUAL_PARTY_OUTREACH'
  | 'STAGE_3_CONTRACT_AND_PDC'
  | 'STAGE_4_UPCOMING_VACANT_PIVOT';

export interface LeadSyncAndRenewalBarProps {
  selectedAgent: AgentFilter;
  onSelectAgent: (agent: AgentFilter) => void;
  selectedDh2Stage: Dh2StageFilter;
  onSelectDh2Stage: (stage: Dh2StageFilter) => void;
  onTriggerPeopleSync: () => void;
  isSyncing?: boolean;
  lastSyncedLabel?: string;
}

const AGENTS: AgentFilter[] = ['ALL', 'DAISY', 'CHELSEA', 'MARY', 'CLARA', 'LINDA', 'NINA', 'JEN_WANG'];

export const LeadSyncAndRenewalBar: React.FC<LeadSyncAndRenewalBarProps> = ({
  selectedAgent,
  onSelectAgent,
  selectedDh2Stage,
  onSelectDh2Stage,
  onTriggerPeopleSync,
  isSyncing = false,
  lastSyncedLabel = 'goraha bot (2021–2026)',
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <Users className="h-4 w-4 text-red-500" />
          Agent Mesh:
        </span>
        {AGENTS.map(agent => {
          const active = selectedAgent === agent;
          return (
            <button
              key={agent}
              type="button"
              onClick={() => onSelectAgent(agent)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? 'bg-red-500 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {agent.replace('_', ' ')}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          DH2 Renewal:
        </span>
        <select
          aria-label="DH2 Renewal Pipeline Stage"
          value={selectedDh2Stage}
          onChange={e => onSelectDh2Stage(e.target.value as Dh2StageFilter)}
          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        >
          <option value="ALL">All Stages</option>
          <option value="STAGE_1_RERA_100_90_WINDOW">Stage 1: 100-90d RERA</option>
          <option value="STAGE_1_MISSING_EJARI_CHECKIN">Stage 1: Missing Ejari</option>
          <option value="STAGE_2_DUAL_PARTY_OUTREACH">Stage 2: 90d Outreach</option>
          <option value="STAGE_3_CONTRACT_AND_PDC">Stage 3: Contract & PDC</option>
          <option value="STAGE_4_UPCOMING_VACANT_PIVOT">Stage 4: Upcoming Vacant</option>
        </select>

        <button
          type="button"
          onClick={onTriggerPeopleSync}
          disabled={isSyncing}
          className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-red-500 dark:hover:bg-red-600"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'Syncing...' : `Sync ${lastSyncedLabel}`}
        </button>
      </div>
    </div>
  );
};
