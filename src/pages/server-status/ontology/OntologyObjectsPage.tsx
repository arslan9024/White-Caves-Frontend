/**
 * @file src/pages/server-status/ontology/OntologyObjectsPage.tsx
 * @description Interactive React Flow DAG + Sliding Window Toolbar + Pagination + Node Inspector
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Columns2, X, GitFork, Layers, Share2, Network, ListTree } from 'lucide-react';
import { buildOntologyFlowElements } from '../../../utils/ontologyTreeLayout.fp';
import { applyRupFocusHighlight } from '../../../utils/ontologyRelationsCache.fp';
import { OntologyRelationsDrawer } from '../../../features/server-status/ontology/OntologyRelationsDrawer';
import { useOntologyRupTriad } from '../../../features/server-status/ontology/useOntologyRupTriad';
import { OntologyGraphCanvas } from './OntologyGraphCanvas';
import { OntologyTreeListView } from './OntologyTreeListView';
import { OntologyCanvasToolbar } from './OntologyCanvasToolbar';
import { OntologyPaginationBar } from './OntologyPaginationBar';
import { useOntologyTreeNavigation } from './useOntologyTreeNavigation';

export const OntologyObjectsPage: React.FC = () => {
  const [viewMode, setViewMode] = useState<'GRAPH' | 'TREE' | 'SPLIT'>('GRAPH');
  const [fitViewNonce, setFitViewNonce] = useState<number>(0);
  const {
    branchFilter,
    setBranchFilter,
    depthWindow,
    setDepthWindow,
    direction,
    setDirection,
    searchQuery,
    setSearchQuery,
    activeSource,
    selectedNodeId,
    setSelectedNodeId,
    loading,
    error,
    ancestors,
    canStepUp,
    handleStepUp,
    handleResetRoot,
    handleSelectAncestor,
    bounds,
    hasPrev,
    hasNext,
    handlePrevPage,
    handleNextPage,
  } = useOntologyTreeNavigation();

  const maxLevel = depthWindow + 1;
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
      setSelectedNodeId(focusNodeId);
      setFitViewNonce(n => n + 1);
    }
  }, [focusNodeId, setSelectedNodeId]);

  const handleSelectNode = (nodeId: string | null) => {
    setSelectedNodeId(nodeId);
    if (nodeId && showRupRelations) {
      selectNodeForRup(nodeId);
    }
  };

  const { nodes: baseNodes, edges: baseEdges } = useMemo(
    () => buildOntologyFlowElements(branchFilter, maxLevel, activeSource, searchQuery, direction),
    [branchFilter, maxLevel, activeSource, searchQuery, direction]
  );

  const { nodes, edges } = useMemo(
    () => applyRupFocusHighlight(baseNodes, baseEdges, triad, showRupRelations),
    [baseNodes, baseEdges, triad, showRupRelations]
  );

  const sharedDagCount = useMemo(() => edges.filter(edge => edge.animated).length, [edges]);

  const selectedObject = useMemo(
    () => (selectedNodeId ? (activeSource.find(item => item.id === selectedNodeId) ?? null) : null),
    [activeSource, selectedNodeId]
  );

  return (
    <div className="flex flex-col min-h-[680px] gap-3">
      <OntologyCanvasToolbar
        branchFilter={branchFilter}
        onBranchChange={setBranchFilter}
        depthWindow={depthWindow}
        onDepthWindowChange={setDepthWindow}
        direction={direction}
        onDirectionChange={setDirection}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        ancestors={ancestors}
        canStepUp={canStepUp}
        onStepUp={handleStepUp}
        onResetRoot={handleResetRoot}
        onSelectAncestor={handleSelectAncestor}
        onFitView={() => setFitViewNonce(n => n + 1)}
        showRupRelations={showRupRelations}
        onToggleRupRelations={toggleRupRelations}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <strong className="text-slate-700 dark:text-slate-200">{nodes.length}</strong> objects
          </span>
          <span className="inline-flex items-center gap-1.5">
            <GitFork className="w-3.5 h-3.5 text-slate-400" />
            <strong className="text-slate-700 dark:text-slate-200">{edges.length}</strong> links
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Share2 className="w-3.5 h-3.5 text-red-500" />
            <strong className="text-red-500">{sharedDagCount}</strong> shared DAG links
          </span>
          {loading ? <span className="text-slate-400">Syncing ontology tree...</span> : null}
        </div>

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
            onClick={() => setViewMode('TREE')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              viewMode === 'TREE'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <ListTree className="w-3.5 h-3.5" />
            Tree List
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
      </div>

      <div className="flex gap-3 h-[620px] min-h-[620px]">
        <div className="flex-1 h-[620px] min-h-[620px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden relative">
          {error ? (
            <div className="p-3 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border-b border-red-200 dark:border-red-900">
              {error}
            </div>
          ) : null}
          {viewMode === 'GRAPH' ? (
            <OntologyGraphCanvas
              key={fitViewNonce}
              nodes={nodes}
              edges={edges}
              direction={direction}
              onChangeDirection={setDirection}
              onSelectObject={setSelectedNodeId}
            />
          ) : viewMode === 'TREE' ? (
            <OntologyTreeListView
              items={activeSource}
              branchFilter={branchFilter}
              maxLevel={maxLevel}
              searchQuery={searchQuery}
              selectedNodeId={selectedNodeId}
              onSelectNode={handleSelectNode}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 p-3">
              <div className="lg:col-span-7">
                <OntologyGraphCanvas
                  key={fitViewNonce}
                  nodes={nodes}
                  edges={edges}
                  direction={direction}
                  onChangeDirection={setDirection}
                  onSelectObject={setSelectedNodeId}
                />
              </div>
              <div className="lg:col-span-5 max-h-[calc(100vh-210px)] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <OntologyTreeListView
                  items={activeSource}
                  branchFilter={branchFilter}
                  maxLevel={maxLevel}
                  searchQuery={searchQuery}
                  selectedNodeId={selectedNodeId}
                  onSelectNode={handleSelectNode}
                />
              </div>
            </div>
          )}
        </div>

        {showRupRelations && (triad || isLoadingTriad) ? (
          <OntologyRelationsDrawer
            triad={triad}
            isLoading={isLoadingTriad}
            onClose={closeRupDrawer}
            onSelectNode={id => handleSelectNode(id)}
          />
        ) : selectedObject ? (
          <aside className="w-80 shrink-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 overflow-y-auto flex flex-col gap-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-500">
                  {selectedObject.stereotype.replace(/_/g, ' ')} · L{selectedObject.level}
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedObject.name}
                </h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                  {selectedObject.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                aria-label="Close inspector"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Parents ({selectedObject.parentIds.length})
              </h4>
              {selectedObject.parentIds.length === 0 ? (
                <p className="text-xs text-slate-400">Root object (no parents)</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {selectedObject.parentIds.map(pid => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => setSelectedNodeId(pid)}
                      className="px-2 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                      {pid}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Children ({selectedObject.childIds.length})
              </h4>
              {selectedObject.childIds.length === 0 ? (
                <p className="text-xs text-slate-400">Leaf object (no children)</p>
              ) : (
                <div className="flex flex-col gap-1">
                  {selectedObject.childIds.map(cid => (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => setSelectedNodeId(cid)}
                      className="text-left px-2.5 py-1.5 rounded-md text-xs font-medium bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {cid}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>
        ) : null}
      </div>

      <OntologyPaginationBar
        bounds={bounds}
        hasPrev={hasPrev}
        hasNext={hasNext}
        onPrevPage={handlePrevPage}
        onNextPage={handleNextPage}
      />
    </div>
  );
};
