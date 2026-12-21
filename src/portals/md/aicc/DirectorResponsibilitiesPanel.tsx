import React, { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, Gauge, Layers, Play } from 'lucide-react';
import { getDirectorJobResponsibilities } from './sanctum-data/jobResponsibilities.data';
import {
  dispatchFloorRevenueWorkflow,
  getFloorWorkflow,
  type WorkflowActionResult,
} from './workflows/zoeFloorWorkflows.fp';
import type { ZoeFloorWorkflowDef } from './workflows/zoeFloorWorkflows.constants';

interface DirectorResponsibilitiesPanelProps {
  dirCode: string;
  deptCode: string;
}

export const DirectorResponsibilitiesPanel: React.FC<DirectorResponsibilitiesPanelProps> = ({
  dirCode,
  deptCode,
}) => {
  const resp = getDirectorJobResponsibilities(dirCode) ?? getDirectorJobResponsibilities(deptCode);
  const [dispatchResult, setDispatchResult] = useState<WorkflowActionResult<{
    workflow: ZoeFloorWorkflowDef;
    actorId: string;
    chain: string;
  }> | null>(null);

  useEffect(() => {
    setDispatchResult(null);
  }, [dirCode, deptCode]);

  if (!resp) {
    return null;
  }

  const floorWorkflow = getFloorWorkflow(resp.deptCode).data;
  const handleDispatch = () => {
    setDispatchResult(dispatchFloorRevenueWorkflow(resp.deptCode, resp.dirCode));
  };

  return (
    <section
      data-testid={`director-responsibilities-${resp.dirCode}`}
      className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 mb-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-sky-400" />
          <h3 className="text-sm font-bold text-white">
            {resp.directorName} ({resp.dirCode} · {resp.deptCode}) — Director Mandate
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {resp.slaTargets.map(sla => (
            <span
              key={sla}
              className="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-[11px] font-semibold text-sky-300"
            >
              {sla}
            </span>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-300 mb-3">{resp.domainMandate}</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
          <div className="flex items-center gap-1.5 font-bold text-emerald-400 mb-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Core Deliverables
          </div>
          <ul className="space-y-1 text-slate-300 list-disc pl-4">
            {resp.coreDeliverables.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
          <div className="flex items-center gap-1.5 font-bold text-violet-400 mb-1.5">
            <Layers className="h-3.5 w-3.5" />
            DMS Ownership
          </div>
          <p className="text-slate-300">{resp.dmsOwnership}</p>
        </div>

        <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
          <div className="flex items-center gap-1.5 font-bold text-amber-400 mb-1.5">
            <Gauge className="h-3.5 w-3.5" />
            TMS Ownership
          </div>
          <p className="text-slate-300">{resp.tmsOwnership}</p>
        </div>
      </div>

      {floorWorkflow && (
        <div className="mt-3 rounded-lg bg-slate-950/80 border border-slate-800 p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs">
            <span className="font-bold text-rose-400">Revenue Workflow:</span>{' '}
            <span className="text-slate-200">{floorWorkflow.revenueAction}</span>{' '}
            <span className="text-slate-400">({floorWorkflow.slaMinutes}m SLA)</span>
          </div>
          <button
            type="button"
            onClick={handleDispatch}
            data-testid={`dispatch-revenue-workflow-${resp.deptCode}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors"
          >
            <Play className="h-3.5 w-3.5" />
            Dispatch Revenue Workflow
          </button>
        </div>
      )}

      {dispatchResult?.ok && dispatchResult.data && (
        <div
          data-testid={`dispatch-revenue-status-${resp.deptCode}`}
          className="mt-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-300"
        >
          <span className="font-bold">{dispatchResult.status}</span> ·{' '}
          {dispatchResult.data.workflow.revenueAction} · Chain: {dispatchResult.data.chain}
        </div>
      )}
    </section>
  );
};
