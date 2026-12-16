/**
 * @file src/features/server-status/ontology/OntologyRelationsDrawer.tsx
 * @description RUP Triad inspector drawer (Actor <-> Action <-> Object) with AEG-043-P masking and cross-route Jump & Focus.
 * @governance AEG-042 (< 350 lines), AEG-043-P (Public Privacy), AEG-056 (Zero inline CSS), AEG-003 (No new Contexts)
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, GitBranch, ShieldCheck, X } from 'lucide-react';
import type { OntologyKind } from '../../../../shared/contracts/ontologyDomain.contract';
import type {
  OntologyNode,
  RupTriadResponse,
} from '../../../../shared/contracts/ontologyRelation.contract';
import { formatSafeSubtitle } from '../../../utils/ontologyRelationsCache.fp';
import { ActorMobilityControls } from './ActorMobilityControls';
import { ActorMobilityHistorySection } from './ActorMobilityHistorySection';
import type { RankTier } from './actorMobility.fp';

export interface OntologyRelationsDrawerProps {
  triad: RupTriadResponse | null;
  isLoading: boolean;
  onClose: () => void;
  onSelectNode?: (nodeId: string) => void;
  onMobilitySuccess?: (
    updatedActorId: string,
    newRankTier: RankTier,
    targetObjectId: string
  ) => void;
}

const ROUTE_BY_KIND: Record<OntologyKind, string> = {
  ACTOR: '/server-status/ontology/actors',
  ACTION: '/server-status/ontology/actions',
  OBJECT: '/server-status/ontology/objects',
};

const BADGE_CLASS_BY_KIND: Record<OntologyKind, string> = {
  ACTOR: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  ACTION: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  OBJECT: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
};

export const OntologyRelationsDrawer: React.FC<OntologyRelationsDrawerProps> = ({
  triad,
  isLoading,
  onClose,
  onSelectNode,
  onMobilitySuccess,
}) => {
  const navigate = useNavigate();
  const [historyRefreshToken, setHistoryRefreshToken] = React.useState(0);

  const handleMobilitySuccess = (
    updatedActorId: string,
    newRankTier: RankTier,
    targetObjectId: string
  ) => {
    setHistoryRefreshToken(prev => prev + 1);
    onMobilitySuccess?.(updatedActorId, newRankTier, targetObjectId);
  };

  if (!triad && !isLoading) return null;

  const handleJump = (node: OntologyNode) => {
    const targetRoute = ROUTE_BY_KIND[node.kind];
    navigate(`${targetRoute}?focusNode=${encodeURIComponent(node.id)}`);
    onSelectNode?.(node.id);
  };

  const renderGroup = (title: string, items: OntologyNode[], emptyLabel: string) => (
    <div>
      <h4 className="mb-1.5 font-semibold uppercase tracking-wider text-slate-500">
        {title} ({items.length})
      </h4>
      {items.length === 0 ? (
        <p className="text-[11px] text-slate-400">{emptyLabel}</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map(item => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => handleJump(item)}
                className="group flex w-full items-center justify-between gap-2 rounded border border-slate-200 px-2.5 py-1.5 text-left transition-colors hover:border-red-400 dark:border-slate-800"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-slate-900 dark:text-slate-100">
                    {item.label}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-500" />
                    <span className="truncate">{formatSafeSubtitle(item)}</span>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold text-red-500 opacity-80 group-hover:opacity-100">
                  Jump
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <aside
      aria-label="RUP Triad Relations Drawer"
      className="w-80 shrink-0 border-l border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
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
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-semibold text-slate-900 dark:text-white">
                {triad.focusNode.label}
              </span>
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${BADGE_CLASS_BY_KIND[triad.focusNode.kind]}`}
              >
                {triad.focusNode.kind}
              </span>
            </div>
            <div className="mt-1 text-[11px] text-slate-500">
              {formatSafeSubtitle(triad.focusNode)}
            </div>
          </div>

          {triad.focusNode.kind === 'ACTOR' && (
            <>
              <ActorMobilityControls
                employeeId={triad.focusNode.id}
                onMobilitySuccess={handleMobilitySuccess}
              />
              <ActorMobilityHistorySection
                actorId={triad.focusNode.id}
                refreshToken={historyRefreshToken}
              />
            </>
          )}

          {renderGroup('Actors', triad.actors, 'No linked actors in 1-hop triad.')}
          {renderGroup('Actions / Use Cases', triad.actions, 'No linked actions in 1-hop triad.')}
          {renderGroup('Objects', triad.objects, 'No linked objects in 1-hop triad.')}
        </div>
      ) : null}
    </aside>
  );
};
