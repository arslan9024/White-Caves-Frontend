import React from 'react';
import { ShieldCheck, Clock, Target, AlertTriangle, Network } from 'lucide-react';
import type { AgentCard } from './sanctum-data/types';
import { ZOE_COO_JOB_RESPONSIBILITIES } from './sanctum-data/jobResponsibilities.data';

interface ZoeCooProfileCardProps {
  executiveCoo: AgentCard;
}

export const ZoeCooProfileCard: React.FC<ZoeCooProfileCardProps> = ({ executiveCoo }) => {
  const resp = ZOE_COO_JOB_RESPONSIBILITIES;

  return (
    <section
      data-testid="zoe-coo-responsibilities-card"
      className="rounded-xl border border-rose-500/30 bg-slate-900/80 p-4 mb-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">
              {executiveCoo.name} ({executiveCoo.code}) — {executiveCoo.roleTitle}
            </h2>
            <p className="text-xs text-slate-400">{resp.mandate}</p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-bold text-emerald-300">
          SLA {executiveCoo.slaResponseMinutes}m · {executiveCoo.kpis.accuracyPercent}% Accuracy
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
          <div className="flex items-center gap-1.5 font-bold text-sky-400 mb-1.5">
            <Clock className="h-3.5 w-3.5" />
            Daily Operational Cadence
          </div>
          <ul className="space-y-1 text-slate-300 list-disc pl-4">
            {resp.dailyCadence.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
          <div className="flex items-center gap-1.5 font-bold text-indigo-400 mb-1.5">
            <Clock className="h-3.5 w-3.5" />
            Weekly Cadence
          </div>
          <ul className="space-y-1 text-slate-300 list-disc pl-4">
            {resp.weeklyCadence.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
          <div className="flex items-center gap-1.5 font-bold text-emerald-400 mb-1.5">
            <Target className="h-3.5 w-3.5" />
            Executive KPIs
          </div>
          <ul className="space-y-1 text-slate-300 list-disc pl-4">
            {resp.kpis.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
          <div className="flex items-center gap-1.5 font-bold text-amber-400 mb-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Escalation Authority
          </div>
          <ul className="space-y-1 text-slate-300 list-disc pl-4 mb-2">
            {resp.escalationAuthority.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="flex items-center gap-1 text-[11px] text-slate-400 border-t border-slate-800 pt-1.5">
            <Network className="h-3 w-3 text-rose-400 shrink-0" />
            <span>{resp.meshOversight}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
