/**
 * SupervisorTelemetryCards.tsx — High-density live telemetry cards for all 5 Operational AI Supervisors
 * (Diana, Daisy, Mary, Linda, Henry) with real-time KPI chips.
 * Standard: AEGIS Single Purpose File Law (< 350 lines, AEG-042).
 */
import React, { FC } from 'react';
import {
  Mail,
  KeyRound,
  Building2,
  MessageSquare,
  FileCheck2,
  ArrowUpRight,
  Zap,
} from 'lucide-react';
import {
  CANONICAL_AI_SUPERVISOR_LIST,
  type OperationalAiSupervisorChain,
} from './formulas/aiAssistantSupervisorHierarchy.formula';

export interface SupervisorTelemetryCardsProps {
  onSelectChain: (chain: OperationalAiSupervisorChain) => void;
  onOpenWorkspace?: (route: string) => void;
}

interface SupervisorKpiMeta {
  icon: React.ReactNode;
  badgeColor: string;
  borderColor: string;
  livePill: string;
  kpiChips: Array<{ label: string; value: string; color?: string }>;
}

const SUPERVISOR_KPI_MAP: Record<string, SupervisorKpiMeta> = {
  diana: {
    icon: <Mail size={16} className="text-amber-400" />,
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    borderColor: 'hover:border-amber-500/50',
    livePill: 'Pacing Active • 45/hr',
    kpiChips: [
      { label: 'Send Pace', value: '45 emails/hr', color: 'text-amber-300' },
      { label: 'Reply Rate', value: '18.4% (Hot)', color: 'text-emerald-400' },
      { label: 'Campaign Engine', value: 'Owner Outreach', color: 'text-slate-300' },
    ],
  },
  daisy: {
    icon: <KeyRound size={16} className="text-pink-400" />,
    badgeColor: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
    borderColor: 'hover:border-pink-500/50',
    livePill: '12 Active Viewings',
    kpiChips: [
      { label: 'DH2 Pipeline', value: '24 Deals', color: 'text-pink-300' },
      { label: 'Ejari Speed', value: '&lt; 4 Hours', color: 'text-emerald-400' },
      { label: 'Viewing Handoff', value: 'Linda -> Daisy', color: 'text-slate-300' },
    ],
  },
  mary: {
    icon: <Building2 size={16} className="text-emerald-400" />,
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    borderColor: 'hover:border-emerald-500/50',
    livePill: 'Vault Sync 100%',
    kpiChips: [
      { label: 'Vault Intake', value: '144 Units', color: 'text-emerald-300' },
      { label: 'Unit Matching', value: 'Archer AI 94%', color: 'text-sky-300' },
      { label: 'DH2 Clusters', value: 'All 28 Clusters', color: 'text-slate-300' },
    ],
  },
  linda: {
    icon: <MessageSquare size={16} className="text-emerald-400" />,
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    borderColor: 'hover:border-emerald-500/50',
    livePill: '10 SIMs Connected',
    kpiChips: [
      { label: 'Inbound Velocity', value: '12 msg/min', color: 'text-emerald-300' },
      { label: 'Landlord Replies', value: '62 Today', color: 'text-amber-300' },
      { label: 'Hot Leads', value: '9 Assigned', color: 'text-red-400' },
    ],
  },
  henry: {
    icon: <FileCheck2 size={16} className="text-sky-400" />,
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    borderColor: 'hover:border-sky-500/50',
    livePill: 'OCR Pipeline Ready',
    kpiChips: [
      { label: 'OCR Verified', value: '89 Documents', color: 'text-sky-300' },
      { label: 'Title Deed Check', value: 'DLD REST API', color: 'text-emerald-400' },
      { label: 'Statutory Role', value: 'Sole Male Officer', color: 'text-purple-300' },
    ],
  },
};

export const SupervisorTelemetryCards: FC<SupervisorTelemetryCardsProps> = ({
  onSelectChain,
  onOpenWorkspace,
}) => {
  return (
    <section className="mb-4" data-testid="supervisor-telemetry-cockpit">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <h2 className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase">
            Operational AI Supervisors Telemetry Cockpit (5 Active Seats)
          </h2>
        </div>
        <span className="text-[10px] font-mono text-slate-400">
          MD-01 → WC-COO-01 (Zoe) Governance
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        {CANONICAL_AI_SUPERVISOR_LIST.map(chain => {
          const meta = SUPERVISOR_KPI_MAP[chain.key] || {
            icon: <Zap size={16} />,
            badgeColor: 'bg-slate-800 text-slate-300 border-slate-700',
            borderColor: 'hover:border-red-500/40',
            livePill: 'Active',
            kpiChips: [],
          };

          return (
            <div
              key={chain.key}
              data-testid={`telemetry-card-${chain.key}`}
              className={`p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 ${meta.borderColor} transition flex flex-col justify-between shadow-lg hover:shadow-red-500/5`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <div className="flex items-center gap-1.5">
                    {meta.icon}
                    <span className="text-xs font-black text-white">{chain.supervisor.name}</span>
                  </div>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${meta.badgeColor}`}
                  >
                    {chain.supervisor.code}
                  </span>
                </div>

                <div className="text-[10px] text-slate-400 font-mono mb-2 line-clamp-1">
                  {chain.deptCode} • {chain.departmentName.split('&')[0]}
                </div>

                <div className="space-y-1 py-1.5 border-y border-slate-800/80 mb-2">
                  {meta.kpiChips.map(kpi => (
                    <div key={kpi.label} className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-400 font-medium">{kpi.label}:</span>
                      <strong className={`font-mono font-bold ${kpi.color || 'text-white'}`}>
                        {kpi.value}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  data-testid={`inspect-squad-${chain.key}`}
                  onClick={() => onSelectChain(chain)}
                  className="flex-1 py-1 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold cursor-pointer transition text-center"
                >
                  Squad Details
                </button>
                {onOpenWorkspace && (
                  <button
                    type="button"
                    title={`Open ${chain.supervisor.name} Workspace`}
                    data-testid={`workspace-link-${chain.key}`}
                    onClick={() => onOpenWorkspace(chain.workspaceRoute)}
                    className="p-1 rounded-lg bg-red-600/20 hover:bg-red-600/40 border border-red-500/40 text-red-300 hover:text-white cursor-pointer transition shrink-0"
                  >
                    <ArrowUpRight size={13} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default SupervisorTelemetryCards;
