/**
 * SupervisorSquadDetailModal.tsx — Detailed Inspector Modal/Drawer for SQD-XX-Y-ZZ-W
 * Standard: AEGIS Single Purpose File Law (< 350 lines, AEG-042).
 */
import React, { FC } from 'react';
import { X, ShieldCheck, Zap, Activity, Users, CheckCircle2 } from 'lucide-react';
import type { OperationalAiSupervisorChain } from './formulas/aiAssistantSupervisorHierarchy.formula';
import { SupervisorResponsibilitiesCard } from './SupervisorResponsibilitiesCard';

export interface SupervisorSquadDetailModalProps {
  chain: OperationalAiSupervisorChain | null;
  onClose: () => void;
  onOpenWorkspace?: (route: string) => void;
}

export const SupervisorSquadDetailModal: FC<SupervisorSquadDetailModalProps> = ({
  chain,
  onClose,
  onOpenWorkspace,
}) => {
  if (!chain) return null;

  const {
    supervisor,
    manager,
    director,
    assistantManager,
    deptCode,
    departmentName,
    workspaceRoute,
  } = chain;

  return (
    <div
      data-testid="supervisor-squad-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-red-500/40 bg-slate-900 shadow-2xl p-6 text-white overflow-hidden relative"
        onClick={e => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          data-testid="close-squad-modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer transition"
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded bg-red-600 text-white">
            {supervisor.squadCode || supervisor.code}
          </span>
          <span className="text-[11px] font-mono text-emerald-400 font-bold flex items-center gap-1">
            <CheckCircle2 size={12} /> ACTIVE SQUAD SEAT
          </span>
        </div>

        <h2 className="text-xl font-black text-white">{supervisor.name}</h2>
        <p className="text-xs text-slate-300 mt-0.5">{supervisor.roleTitle}</p>
        <div className="text-[11px] text-slate-400 font-mono mt-1">
          {deptCode} • {departmentName}
        </div>

        <div className="my-4 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-2">
          <span className="text-[10px] font-mono font-bold uppercase text-slate-400 flex items-center gap-1">
            <ShieldCheck size={12} className="text-red-400" /> Complete Unbroken Upward Reporting
            Chain
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-mono">DIRECTOR</span>
              <strong className="text-purple-300 font-mono text-[11px]">{director.code}</strong>
              <div className="text-slate-200">{director.name}</div>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-mono">DIVISION MANAGER</span>
              <strong className="text-sky-300 font-mono text-[11px]">{manager.code}</strong>
              <div className="text-slate-200">{manager.name}</div>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-mono">ASST MANAGER</span>
              <strong className="text-emerald-300 font-mono text-[11px]">
                {assistantManager.code}
              </strong>
              <div className="text-slate-200">{assistantManager.name}</div>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-red-500/30">
              <span className="text-[10px] text-red-400 block font-mono">
                ACCOUNTABLE SUPERVISOR
              </span>
              <strong className="text-red-300 font-mono text-[11px]">{supervisor.code}</strong>
              <div className="text-white font-bold">{supervisor.name}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs my-3">
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
              <Zap size={11} className="text-amber-400" /> Concurrency
            </span>
            <strong className="text-sm font-black text-white mt-1 block">5 / 5 Units</strong>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
              <Activity size={11} className="text-emerald-400" /> Latency
            </span>
            <strong className="text-sm font-black text-emerald-300 mt-1 block">&lt; 320ms</strong>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
            <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
              <Users size={11} className="text-sky-400" /> Tier Seat
            </span>
            <strong className="text-sm font-black text-sky-300 mt-1 block">Fixed Stop</strong>
          </div>
        </div>

        <div className="my-3">
          <SupervisorResponsibilitiesCard supCode={supervisor.code} />
        </div>

        <div className="flex items-center justify-end gap-2 mt-5 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
          >
            Close
          </button>
          {onOpenWorkspace && (
            <button
              type="button"
              data-testid="squad-modal-open-workspace"
              onClick={() => {
                onClose();
                onOpenWorkspace(workspaceRoute);
              }}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer shadow-lg shadow-red-600/30"
            >
              Open Squad Workspace
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
export default SupervisorSquadDetailModal;
