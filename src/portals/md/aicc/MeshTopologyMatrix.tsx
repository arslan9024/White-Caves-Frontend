import React, { useMemo, useState } from 'react';
import { Grid3X3 } from 'lucide-react';
import { buildMeshTopologyNodes } from './sanctumSelectors.fp';

export const MeshTopologyMatrix: React.FC = () => {
  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const nodes = useMemo(() => buildMeshTopologyNodes(deptFilter), [deptFilter]);

  return (
    <section
      data-testid="mesh-topology-matrix"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <Grid3X3 className="h-4 w-4 text-[#E31E24]" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            1-12-108 Mesh Topology Matrix (108 Engineering + 120 Zoe Assistants)
          </h2>
        </div>
        <select
          aria-label="Filter mesh by department"
          data-testid="mesh-dept-filter"
          value={deptFilter}
          onChange={e => setDeptFilter(e.target.value)}
          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200"
        >
          <option value="ALL">All 12 Departments ({nodes.length} nodes)</option>
          {Array.from({ length: 12 }, (_, idx) => {
            const code = `DEPT-${String(idx + 1).padStart(2, '0')}`;
            return (
              <option key={code} value={code}>
                {code}
              </option>
            );
          })}
        </select>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-12 md:grid-cols-16 gap-1.5 max-h-56 overflow-y-auto">
        {nodes.map(node => (
          <div
            key={node.id}
            title={`${node.id} (${node.deptCode})`}
            className={`px-1.5 py-1 rounded text-[10px] font-bold text-center ${
              node.pool === 'ENGINEERING'
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                : 'bg-[#E31E24]/10 text-[#E31E24]'
            }`}
          >
            {node.label}
          </div>
        ))}
      </div>
    </section>
  );
};
