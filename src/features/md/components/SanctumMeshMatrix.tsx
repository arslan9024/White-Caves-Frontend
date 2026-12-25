import React, { FC } from 'react';
import { Activity } from 'lucide-react';

export interface MeshPulseNode {
  readonly nodeId: string;
  readonly track: 'ENGINEERING' | 'ZOE_BUSINESS';
  readonly active: boolean;
}

export interface SanctumMeshMatrixProps {
  readonly engineeringCount?: number;
  readonly zoeAssistantCount?: number;
  readonly activeNodeIds?: readonly string[];
}

export const SanctumMeshMatrix: FC<SanctumMeshMatrixProps> = ({
  engineeringCount = 108,
  zoeAssistantCount = 120,
  activeNodeIds = [],
}) => {
  const activeSet = new Set(activeNodeIds);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#E31E24]" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Sovereign Mesh Matrix (1-12-{engineeringCount} + {zoeAssistantCount})
          </h2>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {activeSet.size} active pulses
        </span>
      </div>

      <div className="grid grid-cols-12 gap-1" aria-label="Sovereign Mesh Matrix">
        {Array.from({ length: 36 }).map((_, idx) => {
          const nodeId = `node-${idx + 1}`;
          const isActive = activeSet.has(nodeId);
          return (
            <div
              key={nodeId}
              title={nodeId}
              className={`h-3 w-full rounded-sm ${
                isActive
                  ? 'animate-pulse bg-[#E31E24]'
                  : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
