/**
 * @file src/pages/server-status/ontology/OntologyCanvasToolbar.tsx
 * @description Canvas Control Toolbar & Clickable Ancestor Breadcrumb Bar for Ontology Objects
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React from 'react';
import { ArrowUp, ChevronRight, GitBranch, Home, Maximize2, Search, X } from 'lucide-react';
import type {
  DepthWindowSize,
  OntologyBranchFilter,
} from '../../../features/server-status/ontology/ontologySlidingWindow.fp';
import type { OntologyLayoutDirection } from '../../../features/server-status/ontology/ontologyGraphLayout.fp';
import type { OntologyAncestor } from '../../../features/server-status/ontology/ontologyNodes.service';

export interface OntologyCanvasToolbarProps {
  readonly branchFilter: OntologyBranchFilter;
  readonly onBranchChange: (branch: OntologyBranchFilter) => void;
  readonly depthWindow: DepthWindowSize;
  readonly onDepthWindowChange: (depth: DepthWindowSize) => void;
  readonly direction: OntologyLayoutDirection;
  readonly onDirectionChange: (dir: OntologyLayoutDirection) => void;
  readonly searchQuery: string;
  readonly onSearchChange: (q: string) => void;
  readonly ancestors: readonly OntologyAncestor[];
  readonly canStepUp: boolean;
  readonly onStepUp: () => void;
  readonly onResetRoot: () => void;
  readonly onSelectAncestor: (id: string) => void;
  readonly onFitView: () => void;
  readonly showRupRelations?: boolean;
  readonly onToggleRupRelations?: () => void;
}

export const OntologyCanvasToolbar: React.FC<OntologyCanvasToolbarProps> = ({
  branchFilter,
  onBranchChange,
  depthWindow,
  onDepthWindowChange,
  direction,
  onDirectionChange,
  searchQuery,
  onSearchChange,
  ancestors,
  canStepUp,
  onStepUp,
  onResetRoot,
  onSelectAncestor,
  onFitView,
  showRupRelations = false,
  onToggleRupRelations,
}) => {
  return (
    <div className="flex flex-col gap-2 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'THE_HUB', 'AICC_SANCTUM'] as const).map(branch => (
            <button
              key={branch}
              type="button"
              onClick={() => onBranchChange(branch)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                branchFilter === branch
                  ? 'bg-slate-900 text-white dark:bg-red-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {branch === 'ALL'
                ? 'All Branches'
                : branch === 'THE_HUB'
                  ? 'The Hub (HQ)'
                  : 'AICC-Sanctum'}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search & jump to node..."
            aria-label="Search ontology nodes"
            className="w-full pl-8 pr-7 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            disabled={!canStepUp}
            onClick={onStepUp}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            Step Up
          </button>
          <button
            type="button"
            onClick={onResetRoot}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium"
          >
            <Home className="w-3.5 h-3.5" />
            Reset Root
          </button>

          <div className="flex items-center gap-1 pl-1 border-l border-slate-200 dark:border-slate-700">
            <span className="text-slate-500 dark:text-slate-400">Depth:</span>
            {([1, 2, 3] as const).map(depth => (
              <button
                key={depth}
                type="button"
                onClick={() => onDepthWindowChange(depth)}
                className={`px-2 py-0.5 rounded font-semibold ${
                  depthWindow === depth
                    ? 'bg-red-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {depth}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 pl-1 border-l border-slate-200 dark:border-slate-700">
            {(['TB', 'LR'] as const).map(dir => (
              <button
                key={dir}
                type="button"
                onClick={() => onDirectionChange(dir)}
                className={`px-2 py-0.5 rounded font-semibold ${
                  direction === dir
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {dir}
              </button>
            ))}
          </div>

          {onToggleRupRelations ? (
            <button
              type="button"
              onClick={onToggleRupRelations}
              aria-pressed={showRupRelations}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-medium transition-colors ${
                showRupRelations
                  ? 'bg-red-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              Show RUP Relations
            </button>
          ) : null}

          <button
            type="button"
            onClick={onFitView}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Fit View
          </button>
        </div>
      </div>

      {ancestors.length > 0 ? (
        <nav
          aria-label="Ontology Breadcrumb"
          className="flex flex-wrap items-center gap-1 text-xs text-slate-600 dark:text-slate-300"
        >
          {ancestors.map((ancestor, idx) => (
            <React.Fragment key={ancestor.id}>
              {idx > 0 ? <ChevronRight className="w-3.5 h-3.5 text-slate-400" /> : null}
              <button
                type="button"
                onClick={() => onSelectAncestor(ancestor.id)}
                className="px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
              >
                {ancestor.label}
              </button>
            </React.Fragment>
          ))}
        </nav>
      ) : null}
    </div>
  );
};
