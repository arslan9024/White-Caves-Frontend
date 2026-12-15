/**
 * @file src/pages/dashboard/architecture-tree/ArchitectureTreePage.tsx
 * @description Top-down visual DAG UI for /dashboard/architecture-tree
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS), AEG-057 (Constants separated)
 */
import React, { useMemo, useState } from 'react';
import { Background, Controls, ReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { GitFork, Layers, ShieldAlert } from 'lucide-react';
import { buildArchitectureDagElements } from '../../../utils/architectureTreeLayout.fp';
import {
  ARCHITECTURE_BRANCH_OPTIONS,
  ARCHITECTURE_LEVEL_OPTIONS,
  type ArchitectureBranchFilter,
} from './architectureTree.constants';
import './architectureTree.css';

export const ArchitectureTreePage: React.FC = () => {
  const [branchFilter, setBranchFilter] = useState<ArchitectureBranchFilter>('ALL');
  const [maxLevel, setMaxLevel] = useState<number>(5);

  const { nodes, edges, totalPendingActions, mdEscalationCount } = useMemo(
    () => buildArchitectureDagElements(branchFilter, maxLevel),
    [branchFilter, maxLevel]
  );

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] gap-4 p-4 bg-slate-50 dark:bg-slate-950">
      <header className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <GitFork className="w-5 h-5 text-red-500" />
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-white">
              White Caves Architecture Tree
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Top-Down Shared DAG (L0–L5) • ◆ = Shared Diamond Node
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            FIFO Queued: {totalPendingActions}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-600 dark:text-red-400">
            <ShieldAlert className="w-3.5 h-3.5" />
            MD Escalations: {mdEscalationCount}
          </span>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          {ARCHITECTURE_BRANCH_OPTIONS.map(option => (
            <button
              key={option.id}
              type="button"
              onClick={() => setBranchFilter(option.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                branchFilter === option.id
                  ? 'bg-slate-900 text-white dark:bg-red-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span>Max Level:</span>
          {ARCHITECTURE_LEVEL_OPTIONS.map(lvl => (
            <button
              key={lvl}
              type="button"
              onClick={() => setMaxLevel(lvl)}
              className={`px-2.5 py-1 rounded-md font-semibold ${
                maxLevel === lvl
                  ? 'bg-red-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              L{lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <ReactFlow nodes={nodes} edges={edges} fitView>
          <Background />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
};
