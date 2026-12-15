/**
 * @file src/pages/server-status/ontology/OntologyActionsPage.tsx
 * @description RUP Task & FIFO Queue Explorer showing Actor -> Guardrail -> Action -> Target Object -> Audit Event
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React, { useEffect, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { fetchOntologyActions, type OntologyActionNode } from '../../../utils/ontologyApi.fp';

export const OntologyActionsPage: React.FC = () => {
  const [actions, setActions] = useState<OntologyActionNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchOntologyActions()
      .then(data => {
        if (active) setActions(data);
      })
      .catch(err => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load actions');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="p-6 text-xs text-slate-500 dark:text-slate-400">Loading actions...</div>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {actions.map(pipe => (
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
              {pipe.initiatorActorRoles.join(', ')}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              {pipe.guardrailRules.join(' + ')}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white dark:bg-slate-700 font-mono">
              {pipe.targetObjectId}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-mono">
              {pipe.auditEventOutput}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
