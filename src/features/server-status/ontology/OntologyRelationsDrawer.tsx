/**
 * @file src/features/server-status/ontology/OntologyRelationsDrawer.tsx
 * @description Lightweight RUP Triad inspector drawer (Actor <-> Action <-> Object) for selected ontology nodes.
 * @governance AEG-042 (< 350 lines), AEG-056 (Zero inline CSS), AEG-003 (No new Contexts)
 */

import React from 'react';
import { GitBranch, ShieldCheck, X } from 'lucide-react';
import type { RupTriadResponse } from '../../../../shared/contracts/ontologyRelation.contract';

export interface OntologyRelationsDrawerProps {
  triad: RupTriadResponse | null;
  isLoading: boolean;
  onClose: () => void;
  onSelectNode?: (nodeId: string) => void;
}

export const OntologyRelationsDrawer: React.FC<OntologyRelationsDrawerProps> = ({
  triad,
  isLoading,
  onClose,
  onSelectNode,
}) => {
  if (!triad && !isLoading) return null;

  return (
    <aside className="w-80 shrink-0 border-l border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-800">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <GitBranch className="h-4 w-4 text-red-500" />
          <span>RUP Triad Relations</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close RUP Relations Drawer"
          className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {isLoading ? (
        <p className="text-xs text-slate-500">Loading RUP triad...</p>
      ) : triad ? (
        <div className="space-y-4 text-xs">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
            <div className="font-semibold text-slate-900 dark:text-white">
              {triad.focusNode.label}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              {triad.focusNode.kind} · {triad.focusNode.branchScope}
            </div>
          </div>

          <div>
            <h4 className="mb-1.5 font-semibold uppercase tracking-wider text-slate-500">
              Actors ({triad.actors.length})
            </h4>
            <ul className="space-y-1">
              {triad.actors.map(actor => (
                <li key={actor.id}>
                  <button
                    type="button"
                    onClick={() => onSelectNode?.(actor.id)}
                    className="w-full rounded border border-slate-200 px-2 py-1.5 text-left hover:border-red-400 dark:border-slate-800"
                  >
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {actor.label}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-1.5 font-semibold uppercase tracking-wider text-slate-500">
              Actions / Use Cases ({triad.actions.length})
            </h4>
            <ul className="space-y-1">
              {triad.actions.map(action => (
                <li
                  key={action.id}
                  className="rounded border border-slate-200 px-2 py-1.5 dark:border-slate-800"
                >
                  <div className="font-medium text-slate-900 dark:text-slate-100">
                    {action.label}
                  </div>
                  {action.subtitle && (
                    <div className="mt-0.5 flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="h-3 w-3" />
                      <span>{action.subtitle}</span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-1.5 font-semibold uppercase tracking-wider text-slate-500">
              Objects ({triad.objects.length})
            </h4>
            <ul className="space-y-1">
              {triad.objects.map(obj => (
                <li key={obj.id}>
                  <button
                    type="button"
                    onClick={() => onSelectNode?.(obj.id)}
                    className="w-full rounded border border-slate-200 px-2 py-1.5 text-left hover:border-red-400 dark:border-slate-800"
                  >
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {obj.label}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </aside>
  );
};
