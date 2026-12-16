/**
 * @file src/pages/server-status/ontology/OntologyActorsPage.tsx
 * @description Interactive React Flow DAG + Split View + Filterable directory of Actors
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Columns2, LayoutGrid, Network, Search, Shield, Users, X } from 'lucide-react';
import { fetchOntologyActors, type OntologyActorNode } from '../../../utils/ontologyApi.fp';
import { buildActorOntologyDag } from '../../../features/server-status/ontology/ontologyActorActionMappers.fp';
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

export const OntologyActorsPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [branch, setBranch] = useState<OntologyBranchFilter>('ALL');
  const [depthWindow, setDepthWindow] = useState<DepthWindowSize>(2);
  const [page, setPage] = useState(1);
  const [fitViewNonce, setFitViewNonce] = useState(0);
  const [viewMode, setViewMode] = useState<'GRAPH' | 'LIST' | 'SPLIT'>('GRAPH');
  const [direction, setDirection] = useState<OntologyLayoutDirection>('TB');
  const [actors, setActors] = useState<OntologyActorNode[]>([]);
  const [selectedActorId, setSelectedActorId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchOntologyActors(branch)
      .then(data => {
        if (active) setActors(data);
      })
      .catch(err => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load actors');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [branch]);

  const filtered = useMemo(
    () =>
      actors.filter(a => {
        if (
          query &&
          !a.name.toLowerCase().includes(query.toLowerCase()) &&
          !a.jobRoleId.toLowerCase().includes(query.toLowerCase()) &&
          !a.departmentId.toLowerCase().includes(query.toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [actors, query]
  );

  const bounds = useMemo(
    () => computePageBounds(filtered.length, page, 36),
    [filtered.length, page]
  );
  const pagedActors = useMemo(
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
      setSelectedActorId(focusNodeId);
      setFitViewNonce(n => n + 1);
    }
  }, [focusNodeId]);

  const handleSelectActor = (id: string | null) => {
    setSelectedActorId(id);
    if (id && showRupRelations) {
      selectNodeForRup(id);
    }
  };

  const { nodes: baseNodes, edges: baseEdges } = useMemo(
    () => buildActorOntologyDag(pagedActors, query, direction),
    [pagedActors, query, direction]
  );

  const { nodes, edges } = useMemo(
    () => applyRupFocusHighlight(baseNodes, baseEdges, triad, showRupRelations),
    [baseNodes, baseEdges, triad, showRupRelations]
  );

  const selectedActor = useMemo(
    () => (selectedActorId ? (actors.find(a => a.id === selectedActorId) ?? null) : null),
    [actors, selectedActorId]
  );

  const renderActorCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3">
      {filtered.map(actor => {
        const isSelected = selectedActorId === actor.id;
        return (
          <button
            key={actor.id}
            type="button"
            onClick={() => setSelectedActorId(actor.id)}
            className={`text-left p-4 rounded-xl border transition-colors space-y-2 ${
              isSelected
                ? 'bg-red-50/60 dark:bg-red-950/20 border-red-400 dark:border-red-700'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">{actor.name}</h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                <Shield className="w-3 h-3 text-red-500" />
                {actor.privacyClearanceTier}
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
              <div>Type: {actor.actorType}</div>
              <div>Dept: {actor.departmentId}</div>
              <div>Role: {actor.jobRoleId}</div>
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
        onBranchChange={b => {
          setBranch(b);
          setPage(1);
        }}
        depthWindow={depthWindow}
        onDepthWindowChange={setDepthWindow}
        direction={direction}
        onDirectionChange={setDirection}
        searchQuery={query}
        onSearchChange={q => {
          setQuery(q);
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
          <Users className="w-3.5 h-3.5 text-slate-400" />
          <strong className="text-slate-700 dark:text-slate-200">{filtered.length}</strong> actors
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
            <LayoutGrid className="w-3.5 h-3.5" />
            Directory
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
        {loading ? <span className="text-slate-400">Loading actors...</span> : null}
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
              onSelectObject={setSelectedActorId}
            />
          ) : viewMode === 'LIST' ? (
            <div className="h-full overflow-y-auto">{renderActorCards()}</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 p-3">
              <div className="lg:col-span-7">
                <OntologyGraphCanvas
                  nodes={nodes}
                  edges={edges}
                  direction={direction}
                  onChangeDirection={setDirection}
                  onSelectObject={setSelectedActorId}
                />
              </div>
              <div className="lg:col-span-5 max-h-[calc(100vh-210px)] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                {renderActorCards()}
              </div>
            </div>
          )}
        </div>

        {showRupRelations && (triad || isLoadingTriad) ? (
          <OntologyRelationsDrawer
            triad={triad}
            isLoading={isLoadingTriad}
            onClose={closeRupDrawer}
            onSelectNode={id => handleSelectActor(id)}
            onMobilitySuccess={updatedActorId => {
              fetchOntologyActors(branch)
                .then(data => setActors(data))
                .catch(() => {});
              selectNodeForRup(updatedActorId);
            }}
          />
        ) : selectedActor ? (
          <aside className="w-80 shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 overflow-y-auto flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-500">
                  {selectedActor.branch.replace(/_/g, ' ')} · {selectedActor.privacyClearanceTier}
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedActor.name}
                </h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                  {selectedActor.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedActorId(null)}
                aria-label="Close actor inspector"
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 border-t border-slate-100 dark:border-slate-800 pt-3">
              <div>
                <span className="font-semibold">Type:</span> {selectedActor.actorType}
              </div>
              <div>
                <span className="font-semibold">Department:</span> {selectedActor.departmentId}
              </div>
              <div>
                <span className="font-semibold">Job Role:</span> {selectedActor.jobRoleId}
              </div>
              <div>
                <span className="font-semibold">User Role:</span> {selectedActor.userRoleId}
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
