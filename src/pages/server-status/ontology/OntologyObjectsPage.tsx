/**
 * @file src/pages/server-status/ontology/OntologyObjectsPage.tsx
 * @description Interactive React Flow DAG + Level 0-4 filter + Branch highlighter
 * @compliance AEG-042 (< 350 lines), AEG-056 (Zero Inline CSS)
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Background, Controls, ReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { fetchOntologyObjects, type OntologyObjectNode } from '../../../utils/ontologyApi.fp';
import {
  buildOntologyFlowElements,
  type OntologyBranchFilter,
} from '../../../utils/ontologyTreeLayout.fp';

export const OntologyObjectsPage: React.FC = () => {
  const [branchFilter, setBranchFilter] = useState<OntologyBranchFilter>('ALL');
  const [maxLevel, setMaxLevel] = useState<number>(3);
  const [objects, setObjects] = useState<OntologyObjectNode[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchOntologyObjects()
      .then(data => {
        if (active) setObjects(data);
      })
      .catch(err => {
        if (active)
          setError(err instanceof Error ? err.message : 'Failed to load ontology objects');
      });
    return () => {
      active = false;
    };
  }, []);

  const { nodes, edges } = useMemo(
    () =>
      buildOntologyFlowElements(branchFilter, maxLevel, objects.length > 0 ? objects : undefined),
    [branchFilter, maxLevel, objects]
  );

  return (
    <div className="flex flex-col h-[calc(100vh-14rem)] gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          {(['ALL', 'THE_HUB', 'AICC_SANCTUM'] as const).map(branch => (
            <button
              key={branch}
              type="button"
              onClick={() => setBranchFilter(branch)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                branchFilter === branch
                  ? 'bg-slate-900 text-white dark:bg-red-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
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
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span>Max Level:</span>
          {[1, 2, 3, 4].map(lvl => (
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
        {error ? <div className="p-4 text-xs text-red-600 dark:text-red-400">{error}</div> : null}
        <ReactFlow nodes={nodes} edges={edges} fitView>
          <Background />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
};
