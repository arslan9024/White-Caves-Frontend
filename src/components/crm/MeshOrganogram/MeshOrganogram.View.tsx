import React, { useState } from 'react';
import { Network } from 'lucide-react';
import { MESH_TOPOLOGY_SAMPLE_NODES, filterNodesByFloor, type MESH_TOPOLOGYNode } from './MeshOrganogram.logic';

export interface MeshOrganogramViewProps {
  nodes?: MESH_TOPOLOGYNode[];
}

export const MeshOrganogramView: React.FC<MeshOrganogramViewProps> = ({
  nodes = MESH_TOPOLOGY_SAMPLE_NODES,
}) => {
  const [selectedFloor, setSelectedFloor] = useState<number | 'ALL'>('ALL');
  const visible = filterNodesByFloor(nodes, selectedFloor);

  return (
    <section className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-[var(--wc-red)]" />
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            1-12-108 MESH_TOPOLOGY Protocol Organogram
          </h2>
        </div>
        <select
          aria-label="Filter by floor"
          value={String(selectedFloor)}
          onChange={e =>
            setSelectedFloor(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
          }
          className="px-2.5 py-1 text-xs rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
        >
          <option value="ALL">All Floors (1–13)</option>
          {Array.from({ length: 13 }, (_, i) => i + 1).map(f => (
            <option key={f} value={f}>
              Floor {f}
            </option>
          ))}
        </select>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {visible.map(node => (
          <div
            key={node.id}
            className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono text-[var(--wc-red)]">{node.seatCode}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600">
                {node.health}
              </span>
            </div>
            <div className="text-sm font-semibold text-[var(--text-primary)]">{node.name}</div>
            <div className="text-xs text-[var(--text-muted)]">
              {node.role} · Floor {node.floor}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default MeshOrganogramView;
