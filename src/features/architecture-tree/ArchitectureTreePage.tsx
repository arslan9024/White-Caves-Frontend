/**
 * @file src/features/architecture-tree/ArchitectureTreePage.tsx
 * @description Interactive React Flow viewer for White Caves Root -> Twin Towers -> Shared 12 Departments -> Leaves
 * @compliance AEG-042 (< 350 lines), AEG-003 (0 new React Contexts)
 */
import { useMemo, useState } from 'react';
import { Background, Controls, MiniMap, ReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { buildReactFlowElements, type TowerFilter } from './architectureTreeLayout.fp';

export function ArchitectureTreePage() {
  const [towerFilter, setTowerFilter] = useState<TowerFilter>('ALL');
  const [departmentsExpanded, setDepartmentsExpanded] = useState<boolean>(true);

  const { nodes, edges } = useMemo(
    () => buildReactFlowElements(towerFilter, departmentsExpanded),
    [towerFilter, departmentsExpanded]
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] w-full flex-col bg-slate-50">
      {/* Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <div>
          <h1 className="text-base font-bold text-slate-900">
            White Caves Object Architecture Tree (L0 → L5)
          </h1>
          <p className="text-xs text-slate-500">
            Red dashed borders &amp; animated lines indicate nodes shared by TheHub &amp;
            AICCSanctum
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', 'THE_HUB', 'AICC_SANCTUM'] as const).map(mode => (
            <button
              key={mode}
              type="button"
              onClick={() => setTowerFilter(mode)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                towerFilter === mode
                  ? 'bg-[#E31E24] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {mode === 'ALL'
                ? 'Full Twin-Tower View'
                : mode === 'THE_HUB'
                  ? 'TheHub (MD + Humans)'
                  : 'AICCSanctum (Zoe + AI)'}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setDepartmentsExpanded(prev => !prev)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            {departmentsExpanded ? 'Collapse 12 Depts & Leaves' : 'Expand 12 Depts & Leaves'}
          </button>
        </div>
      </div>

      {/* Interactive React Flow Canvas */}
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          fitViewOptions={{ padding: 0.18 }}
          minZoom={0.25}
          maxZoom={1.6}
        >
          <Background gap={18} size={1} color="#CBD5E1" />
          <Controls />
          <MiniMap zoomable pannable />
        </ReactFlow>
      </div>
    </div>
  );
}

export default ArchitectureTreePage;
