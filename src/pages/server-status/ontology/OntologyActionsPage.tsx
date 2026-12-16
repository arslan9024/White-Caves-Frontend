/**
 * @file src/pages/server-status/ontology/OntologyActionsPage.tsx
 * @description Interactive React Flow DAG + Split View + RUP Task & FIFO Queue Explorer
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Columns2,
  List,
  Network,
  Search,
  ShieldCheck,
  Workflow,
  X,
} from 'lucide-react';
import { fetchOntologyActions, type OntologyActionNode } from '../../../utils/ontologyApi.fp';
import { buildActionOntologyDag } from '../../../features/server-status/ontology/ontologyActorActionMappers.fp';
import type { OntologyLayoutDirection } from '../../../features/server-status/ontology/ontologyGraphLayout.fp';
import {
  computePageBounds,
  type DepthWindowSize,
  type OntologyBranchFilter,
} from '../../../features/server-status/ontology/ontologySlidingWindow.fp';
import { OntologyCanvasToolbar } from './OntologyCanvasToolbar';
import { OntologyGraphCanvas } from './OntologyGraphCanvas';
import { OntologyPaginationBar } from './OntologyPaginationBar';
import { applyRupFocusHighlight } from '../../../utils/ontologyRelationsCache.fp';
import { OntologyRelationsDrawer } from '../../../features/server-status/ontology/OntologyRelationsDrawer';
import { useOntologyRupTriad } from '../../../features/server-status/ontology/useOntologyRupTriad';

export const OntologyActionsPage: React.FC = () => {
  const [actions, setActions] = useState<OntologyActionNode[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [branch, setBranch] = useState<OntologyBranchFilter>('ALL');
  const [depthWindow, setDepthWindow] = useState<DepthWindowSize>(2);
  const [page, setPage] = useState(1);
  const [fitViewNonce, setFitViewNonce] = useState(0);
  const [viewMode, setViewMode] = useState<'GRAPH' | 'LIST' | 'SPLIT'>('GRAPH');
  const [direction, setDirection] = useState<OntologyLayoutDirection>('LR');
  const [selectedActionId, setSelectedActionId] = useState<string | null>(null);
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

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      pipe =>
        pipe.name.toLowerCase().includes(q) ||
        pipe.id.toLowerCase().includes(q) ||
        pipe.actionType.toLowerCase().includes(q) ||
        pipe.targetObjectId.toLowerCase().includes(q) ||
        pipe.auditEventOutput.toLowerCase().includes(q)
    );
  }, [actions, searchQuery]);

  const bounds = useMemo(
    () => computePageBounds(filtered.length, page, 36),
    [filtered.length, page]
  );
  const pagedActions = useMemo(
    () => filtered.slice(Math.max(0, bounds.startIndex - 1), bounds.endIndex),
    [filtered, bounds.startIndex, bounds.endIndex]
  );

  const {
    focusNodeId,
    showRupRelations,
    triad,
    isLoadingTriad,
    selectNodeForRup,
    toggleRupRelations,
    closeRupDrawer,
  } = useOntologyRupTriad();

  useEffect(() => {
    if (focusNodeId) {
      setSelectedActionId(focusNodeId);
      setDirection('LR');
      setFitViewNonce(n => n + 1);
    }
  }, [focusNodeId]);

  const handleSelectAction = (id: string | null) => {
    setSelectedActionId(id);
    if (id && showRupRelations) {
      selectNodeForRup(id);
    }
  };

  const { nodes: baseNodes, edges: baseEdges } = useMemo(
    () => buildActionOntologyDag(pagedActions, searchQuery, direction),
    [pagedActions, searchQuery, direction]
  );

  const { nodes, edges } = useMemo(
    () => applyRupFocusHighlight(baseNodes, baseEdges, triad, showRupRelations),
    [baseNodes, baseEdges, triad, showRupRelations]
  );

  const selectedAction = useMemo(
    () => (selectedActionId ? (actions.find(a => a.id === selectedActionId) ?? null) : null),
    [actions, selectedActionId]
  );

  const renderActionCards = () => (
    <div className="space-y-3 p-3">
      {filtered.map(pipe => {
        const isSelected = selectedActionId === pipe.id;
        return (
          <button
            key={pipe.id}
            type="button"
            onClick={() => setSelectedActionId(pipe.id)}
            className={`w-full text-left p-4 rounded-xl border transition-colors space-y-3 ${
              isSelected
                ? 'bg-red-50/60 dark:bg-red-950/20 border-red-400 dark:border-red-700'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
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
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-14rem)] gap-3">
      <OntologyCanvasToolbar
        branchFilter={branch}
        onBranchChange={setBranch}
        depthWindow={depthWindow}
        onDepthWindowChange={setDepthWindow}
        direction={direction}
        onDirectionChange={setDirection}
        searchQuery={searchQuery}
        onSearchChange={q => {
          setSearchQuery(q);
          setPage(1);
        }}
        ancestors={[]}
        canStepUp={false}
        onStepUp={() => {}}
        onResetRoot={() => setPage(1)}
        onSelectAncestor={() => {}}
        onFitView={() => setFitViewNonce(n => n + 1)}
        showRupRelations={showRupRelations}
        onToggleRupRelations={toggleRupRelations}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Workflow className="w-3.5 h-3.5 text-slate-400" />
          <strong className="text-slate-700 dark:text-slate-200">{filtered.length}</strong> action
          pipelines
        </span>
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setViewMode('GRAPH')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              viewMode === 'GRAPH'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            Graph
          </button>
          <button
            type="button"
            onClick={() => setViewMode('LIST')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              viewMode === 'LIST'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Pipelines
          </button>
          <button
            type="button"
            onClick={() => setViewMode('SPLIT')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              viewMode === 'SPLIT'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            Split View
          </button>
        </div>
        {loading ? <span className="text-slate-400">Loading actions...</span> : null}
      </div>

      {error ? (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <div className="flex-1 flex gap-3 min-h-[560px]">
        <div className="flex-1 min-h-[560px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden relative">
          {viewMode === 'GRAPH' ? (
            <OntologyGraphCanvas
              nodes={nodes}
              edges={edges}
              direction={direction}
              onChangeDirection={setDirection}
              onSelectObject={setSelectedActionId}
            />
          ) : viewMode === 'LIST' ? (
            <div className="h-full overflow-y-auto">{renderActionCards()}</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 p-3">
              <div className="lg:col-span-7">
                <OntologyGraphCanvas
                  nodes={nodes}
                  edges={edges}
                  direction={direction}
                  onChangeDirection={setDirection}
                  onSelectObject={setSelectedActionId}
                />
              </div>
              <div className="lg:col-span-5 max-h-[calc(100vh-210px)] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                {renderActionCards()}
              </div>
            </div>
          )}
        </div>

        {showRupRelations && (triad || isLoadingTriad) ? (
          <OntologyRelationsDrawer
            triad={triad}
            isLoading={isLoadingTriad}
            onClose={closeRupDrawer}
            onSelectNode={id => handleSelectAction(id)}
          />
        ) : selectedAction ? (
          <aside className="w-80 shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 overflow-y-auto flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-500">
                  {selectedAction.actionType}
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedAction.name}
                </h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                  {selectedAction.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedActionId(null)}
                aria-label="Close action inspector"
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 border-t border-slate-100 dark:border-slate-800 pt-3">
              <div>
                <span className="font-semibold">Initiators:</span>{' '}
                {selectedAction.initiatorActorRoles.join(', ')}
              </div>
              <div>
                <span className="font-semibold">Guardrails:</span>{' '}
                {selectedAction.guardrailRules.join(' + ')}
              </div>
              <div>
                <span className="font-semibold">Target:</span> {selectedAction.targetObjectId}
              </div>
              <div>
                <span className="font-semibold">Audit Event:</span>{' '}
                {selectedAction.auditEventOutput}
              </div>
            </div>
          </aside>
        ) : null}
      </div>

      <OntologyPaginationBar
        bounds={bounds}
        hasPrev={bounds.page > 1}
        hasNext={bounds.page < bounds.totalPages}
        onPrevPage={() => setPage(p => Math.max(1, p - 1))}
        onNextPage={() => setPage(p => Math.min(bounds.totalPages, p + 1))}
      />
    </div>
  );
};
