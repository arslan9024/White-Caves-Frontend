import React, { FC } from 'react';
import { Cpu } from 'lucide-react';

export interface CouncilNode {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly latencyMs: number;
  readonly health: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
}

export interface SovereignCouncilStripProps {
  readonly nodes: readonly CouncilNode[];
}

export const DEFAULT_COUNCIL_NODES: readonly CouncilNode[] = [
  { id: 'zoe', name: 'Zoe (COO)', role: 'Chief Operating Officer', latencyMs: 42, health: 'ONLINE' },
  { id: 'aegis', name: 'Aegis-Sterling', role: 'Sovereign Architect', latencyMs: 38, health: 'ONLINE' },
  { id: 'aurora', name: 'Aurora', role: 'Design & UX Lead', latencyMs: 51, health: 'ONLINE' },
  { id: 'linda', name: 'Linda', role: 'SIM & WhatsApp Ops', latencyMs: 64, health: 'ONLINE' },
  { id: 'gwynne', name: 'Gwynne', role: 'Git & Release Ops', latencyMs: 29, health: 'ONLINE' },
  { id: 'orion', name: 'Orion', role: 'DevOps & Runtime', latencyMs: 33, health: 'ONLINE' },
  { id: 'diana', name: 'Diana', role: 'Campaigns & Outreach', latencyMs: 47, health: 'ONLINE' },
];

export const SovereignCouncilStrip: FC<SovereignCouncilStripProps> = ({ nodes }) => {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
      {nodes.map(node => (
        <div
          key={node.id}
          className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <Cpu className="h-3.5 w-3.5 text-[#E31E24]" />
            <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
              {node.latencyMs}ms
            </span>
          </div>
          <p className="mt-1.5 truncate text-xs font-semibold text-slate-900 dark:text-white">
            {node.name}
          </p>
          <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">{node.role}</p>
        </div>
      ))}
    </div>
  );
};
