import React, { useEffect, useState } from 'react';
import { GitBranch, ShieldCheck } from 'lucide-react';
import { fetchLifecycleTopology } from './lifecycleGovernance.service';
import type { LifecycleNode } from './lifecycleGovernance.types';

export const LifecycleGovernancePanel: React.FC = () => {
  const [nodes, setNodes] = useState<readonly LifecycleNode[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetchLifecycleTopology().then(res => {
      if (res.ok) {
        setNodes(res.nodes);
      } else {
        setError(res.error ?? 'Failed to load lifecycle topology');
      }
    });
  }, []);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-red-500" />
          <h3 className="text-sm font-semibold text-slate-900">
            Root-to-Leaf Lifecycle Governance (Lyra Vance · DEPT-09)
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
          <ShieldCheck className="h-3.5 w-3.5 text-red-500" />
          {nodes.length} Nodes
        </span>
      </div>
      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {nodes.map(node => (
            <li
              key={node.id}
              className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
            >
              <span className="font-medium text-slate-900">{node.id}</span>
              <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700">
                {node.stage}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
