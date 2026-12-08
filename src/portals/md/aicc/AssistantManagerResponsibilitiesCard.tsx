/**
 * AssistantManagerResponsibilitiesCard.tsx — Displays canonical job responsibilities
 * for an Assistant Manager (AMGR-01-1-01..AMGR-12-9-12) inside AICC-Sanctum.
 * Standard: AEG-042 (< 350 lines), AEG-056 (zero inline CSS).
 */
import React, { FC } from 'react';
import { Briefcase, CheckCircle2, Clock, FolderKanban } from 'lucide-react';
import { getAssistantManagerJobResponsibilities } from './sanctum-data/jobResponsibilities.data.ts';

export interface AssistantManagerResponsibilitiesCardProps {
  amgrCode: string;
}

export const AssistantManagerResponsibilitiesCard: FC<
  AssistantManagerResponsibilitiesCardProps
> = ({ amgrCode }) => {
  const duties = getAssistantManagerJobResponsibilities(amgrCode);
  if (!duties) {
    return null;
  }

  return (
    <div
      data-testid={`am-responsibilities-${duties.amgrCode}`}
      className="mt-2 rounded-md border border-slate-700/80 bg-slate-900/90 p-2.5 text-[11px] text-slate-200"
    >
      <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-slate-800 pb-1">
        <span className="inline-flex items-center gap-1 font-bold text-white">
          <Briefcase className="h-3 w-3 text-red-500" />
          {duties.assistantManagerName}
        </span>
        <span className="font-mono text-[10px] text-slate-400">{duties.amgrCode}</span>
      </div>

      <p className="mb-2 leading-relaxed text-slate-300">{duties.domainMandate}</p>

      <div className="mb-2 space-y-1">
        {duties.coreDeliverables.map(item => (
          <div key={item} className="flex items-start gap-1.5 text-[10px] text-slate-300">
            <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" />
            <span>{item}</span>
          </div>
        ))}
      </div>

      <div className="mb-1.5 flex flex-wrap gap-1.5">
        {duties.slaTargets.map(sla => (
          <span
            key={sla}
            className="inline-flex items-center gap-1 rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-red-400"
          >
            <Clock className="h-2.5 w-2.5" />
            {sla}
          </span>
        ))}
      </div>

      <div className="flex items-start gap-1.5 border-t border-slate-800 pt-1.5 text-[10px] text-slate-400">
        <FolderKanban className="mt-0.5 h-3 w-3 shrink-0 text-slate-500" />
        <span>
          <strong className="text-slate-300">DMS/TMS:</strong> {duties.dmsOwnership} ·{' '}
          {duties.tmsOwnership}
        </span>
      </div>
    </div>
  );
};

export default AssistantManagerResponsibilitiesCard;
