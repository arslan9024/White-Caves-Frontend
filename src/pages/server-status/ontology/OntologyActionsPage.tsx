/**
 * @file src/pages/server-status/ontology/OntologyActionsPage.tsx
 * @description RUP Task & FIFO Queue Explorer showing Actor -> Guardrail -> Action -> Target Object -> Audit Event
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';

interface ActionPipeline {
  readonly id: string;
  readonly name: string;
  readonly actionType: string;
  readonly initiatorRoles: readonly string[];
  readonly guardrails: readonly string[];
  readonly targetObject: string;
  readonly auditEvent: string;
}

const SEED_PIPELINES: readonly ActionPipeline[] = [
  {
    id: 'ACTN_QUALIFY_LEAD',
    name: 'Qualify Inbound WhatsApp Lead',
    actionType: 'RUP_TASK',
    initiatorRoles: ['JOB_WA_CONCIERGE', 'JOB_MESH_BIZ'],
    guardrails: ['aiGuardrail.fp.ts', 'tokenGovernor', 'AEG-043-P'],
    targetObject: 'LEADS',
    auditEvent: 'LEAD_QUALIFIED_EVENT',
  },
  {
    id: 'ACTN_VERIFY_LISTING',
    name: 'Verify Property Inventory & Mask Vault',
    actionType: 'FIFO_QUEUE_ITEM',
    initiatorRoles: ['JOB_HUNTER_VALLEY', 'JOB_HUNTER_DH2'],
    guardrails: ['AEG-043-P', 'RERA_PERMIT_CHECK'],
    targetObject: 'PROPERTIES',
    auditEvent: 'PROPERTY_VERIFIED_EVENT',
  },
  {
    id: 'ACTN_ISSUE_EJARI_DEAL',
    name: 'Execute DLD/Ejari Deal & 5% VAT Ledger',
    actionType: 'COMMAND',
    initiatorRoles: ['JOB_MD_01', 'JOB_COO_AI'],
    guardrails: ['DLD_IDEMPOTENCY', 'FTA_VAT_5PCT', 'AEG-043-P'],
    targetObject: 'DEALS',
    auditEvent: 'DEAL_COMPLETED_EVENT',
  },
];

export const OntologyActionsPage: React.FC = () => {
  return (
    <div className="space-y-4">
      {SEED_PIPELINES.map(pipe => (
        <div
          key={pipe.id}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">{pipe.name}</h2>
              <span className="text-[11px] font-mono text-slate-500">{pipe.id}</span>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-500/10 text-red-600 dark:text-red-400">
              {pipe.actionType}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono">
              {pipe.initiatorRoles.join(', ')}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              {pipe.guardrails.join(' + ')}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white dark:bg-slate-700 font-mono">
              {pipe.targetObject}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-mono">
              {pipe.auditEvent}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
