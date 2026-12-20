// White-Caves-Frontend/src/domains/aiams/AiamsOrganogramPanel.tsx (< 350 lines | AEG-041 & AEG-042)
import React from 'react';
import { useAiamsUiStore } from './aiams.store';
import type { AiamsMeshPayload } from './aiams.queries';
import { CANONICAL_PORTS } from '../../../shared/contracts/ports.constants';

export interface AiamsOrganogramPanelProps {
  readonly data: AiamsMeshPayload | null;
  readonly isLoading?: boolean;
  readonly error?: Error | null;
}

export const AiamsOrganogramPanel: React.FC<AiamsOrganogramPanelProps> = ({
  data,
  isLoading = false,
  error = null,
}) => {
  const { selectedFloor, setSelectedFloor } = useAiamsUiStore();

  if (isLoading)
    return <div className="p-6 text-slate-400">Syncing 1-12-108 Sovereign Mesh...</div>;
  if (error || !data)
    return (
      <div className="p-6 text-red-500">AIAMS Telemetry Offline (:{CANONICAL_PORTS.server})</div>
    );

  const visibleNodes = selectedFloor
    ? data.supervisors.filter(node => node.floor === selectedFloor)
    : data.supervisors;

  return (
    <section className="space-y-6 rounded-xl border border-slate-800 bg-slate-950 p-6 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <span className="rounded bg-red-600/20 px-2 py-1 text-xs font-semibold text-red-400">
            FLOOR 13 · SOVEREIGN EXECUTIVE OFFICE
          </span>
          <h2 className="mt-1 text-xl font-bold">AIAMS 1-12-108 Command Organogram</h2>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="rounded border border-emerald-700/50 bg-emerald-950/50 px-3 py-1.5 text-emerald-300">
            Aurora Euler Gate: {data.auroraStatus} ({data.auroraBenchMs}ms)
          </span>
          <button
            type="button"
            onClick={() => setSelectedFloor(null)}
            className="rounded bg-slate-800 px-3 py-1.5 hover:bg-slate-700"
          >
            All 12 Floors ({data.supervisors.length}/108)
          </button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {data.departments.map(dept => {
          const active = selectedFloor === dept.floor;
          return (
            <button
              key={dept.code}
              type="button"
              onClick={() => setSelectedFloor(active ? null : dept.floor)}
              className={`rounded-lg border p-3 text-left transition ${
                active
                  ? 'border-red-500 bg-red-950/40'
                  : 'border-slate-800 bg-slate-900 hover:border-slate-700'
              }`}
            >
              <div className="text-[11px] font-semibold text-slate-400">FLOOR {dept.floor}</div>
              <div className="mt-1 line-clamp-2 text-xs font-bold">{dept.name}</div>
              <div className="mt-2 text-[11px] text-emerald-400">{dept.activeNodes} / 9 Nodes</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {visibleNodes.map(sup => (
          <div
            key={sup.code}
            className="rounded border border-slate-800 bg-slate-900/70 p-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-slate-400">{sup.code}</span>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </div>
            <div className="mt-1 font-semibold text-slate-100">{sup.title}</div>
            <div className="mt-0.5 text-[11px] text-slate-400">
              Floor {sup.floor} · {sup.leadName}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
