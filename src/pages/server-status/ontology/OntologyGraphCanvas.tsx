/**
 * @file src/pages/server-status/ontology/OntologyGraphCanvas.tsx
 * @description Viewport-bounded React Flow DAG canvas with TB/LR direction & Reset View
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { AlertTriangle, ArrowDownUp, ArrowLeftRight, RotateCcw } from 'lucide-react';
import type { OntologyLayoutDirection } from '../../../utils/ontologyTreeLayout.fp';
import { OntologyObjectNodeCard } from './OntologyObjectNodeCard';

const NODE_TYPES = {
  ontologyNode: OntologyObjectNodeCard,
};

interface OntologyGraphCanvasProps {
  nodes: Node[];
  edges: Edge[];
  direction: OntologyLayoutDirection;
  onChangeDirection: (direction: OntologyLayoutDirection) => void;
  onSelectObject?: (objectId: string) => void;
}

const OntologyGraphCanvasInner: React.FC<OntologyGraphCanvasProps> = ({
  nodes,
  edges,
  direction,
  onChangeDirection,
  onSelectObject,
}) => {
  const { fitView } = useReactFlow();
  const containerRef = useRef<HTMLDivElement>(null);
  const defaultViewport = useMemo(() => ({ x: 40, y: 40, zoom: 0.85 }), []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fitView({ padding: 0.2, duration: 250 });
    }, 30);
    return () => window.clearTimeout(timer);
  }, [direction, nodes.length, fitView]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        void fitView({ padding: 0.2, duration: 200 });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitView]);

  const handleResetView = useCallback(() => {
    void fitView({ padding: 0.2, duration: 300 });
  }, [fitView]);

  return (
    <div
      ref={containerRef}
      className="h-[620px] min-h-[620px] w-full relative overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="absolute right-3 top-3 z-50 pointer-events-auto flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/95 p-1 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
        <button
          type="button"
          onClick={() => onChangeDirection('TB')}
          aria-label="Top to Bottom layout"
          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
            direction === 'TB'
              ? 'bg-slate-900 text-white dark:bg-red-500'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <ArrowDownUp className="h-3.5 w-3.5" />
          TB
        </button>
        <button
          type="button"
          onClick={() => onChangeDirection('LR')}
          aria-label="Left to Right layout"
          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
            direction === 'LR'
              ? 'bg-slate-900 text-white dark:bg-red-500'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          LR
        </button>
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Reset graph view"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {nodes.length === 0 ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-slate-500 dark:text-slate-400">
          <AlertTriangle className="h-8 w-8 text-amber-500" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            No ontology nodes match the current filter
          </p>
          <p className="text-xs">
            Adjust the branch filter, layer depth, or search query to render the DAG.
          </p>
        </div>
      ) : (
        <ReactFlow
          className="relative z-0"
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          defaultViewport={defaultViewport}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.1}
          maxZoom={1.5}
          onlyRenderVisibleElements={true}
          panOnScroll={true}
          panOnDrag={true}
          zoomOnScroll={false}
          zoomOnPinch={true}
          onNodeClick={(_, node) => onSelectObject?.(node.id)}
        >
          <Background gap={16} size={1} />
          <Controls />
          <MiniMap zoomable pannable />
        </ReactFlow>
      )}
    </div>
  );
};

export const OntologyGraphCanvas: React.FC<OntologyGraphCanvasProps> = props => (
  <ReactFlowProvider>
    <OntologyGraphCanvasInner {...props} />
  </ReactFlowProvider>
);
