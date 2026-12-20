import React from 'react';
import { Activity, Building2, CheckCircle2, Layers, ShieldCheck, X } from 'lucide-react';
import type { SanctumMemberProfile } from './sanctumMemberDetail.fp';

export interface SanctumMemberDetailDrawerProps {
  readonly profile: SanctumMemberProfile;
  readonly onClose: () => void;
}

export const SanctumMemberDetailDrawer: React.FC<SanctumMemberDetailDrawerProps> = ({
  profile,
  onClose,
}) => {
  const { employee, ontology, reportingChain, liveWorkings, tasks } = profile;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`${employee.name} member details`}
      data-testid="sanctum-member-detail-drawer"
    >
      <div className="w-full max-w-md h-full bg-[#0F172A] border-s border-slate-800 shadow-2xl flex flex-col overflow-y-auto">
        <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30 text-[10px] font-bold uppercase tracking-wider text-red-400">
              <ShieldCheck size={11} /> Zoe · AICC-Sanctum · {employee.tier}
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-white">{employee.name}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{employee.roleTitle}</p>
            <div className="mt-2 flex items-center gap-2 text-[11px] font-mono text-slate-300">
              <span className="px-2 py-0.5 rounded bg-slate-800">{employee.id}</span>
              <span className="px-2 py-0.5 rounded bg-slate-800">{employee.departmentCode}</span>
              <span className="px-2 py-0.5 rounded bg-slate-800">Floor {employee.floor}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close member detail drawer"
            data-testid="close-sanctum-member-drawer"
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-5 flex-1">
          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Activity size={13} /> Live Workings
            </div>
            <p className="mt-2 text-xs text-slate-200 leading-relaxed">{liveWorkings}</p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
              {reportingChain.map((node, idx) => (
                <React.Fragment key={node}>
                  {idx > 0 && <span className="text-red-400">→</span>}
                  <span className="px-2 py-0.5 rounded bg-slate-800/80 text-slate-200">{node}</span>
                </React.Fragment>
              ))}
            </div>
          </section>

          <section
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
            data-testid="sanctum-member-ontology"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-400">
              <Layers size={13} /> 1 Object · 1 Actor · 1 Action Ontology
            </div>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                  Object
                </dt>
                <dd className="text-slate-200 mt-0.5">{ontology.object}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                  Actor
                </dt>
                <dd className="text-slate-200 mt-0.5">{ontology.actor}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                  Action
                </dt>
                <dd className="text-slate-200 mt-0.5">{ontology.action}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              <Building2 size={13} className="text-red-400" /> Active Tasks ({tasks.length})
            </div>
            <ul className="mt-3 space-y-2">
              {tasks.map(task => (
                <li
                  key={task.id}
                  className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono text-red-400">{task.id}</div>
                    <div className="text-xs text-slate-200 mt-0.5">{task.title}</div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold shrink-0">
                    <CheckCircle2 size={10} /> {task.status}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
