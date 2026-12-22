// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetControlToolbar.tsx
// AEGIS V6.0 | Single Unified Filter & Search Bar (< 150 lines, AEG-042)
// ============================================================================

import React from 'react';
import { Search } from 'lucide-react';
import type { FleetFilterTab } from '../types/fleet.types';

const FILTER_OPTIONS: readonly { id: FleetFilterTab; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'READY', label: 'Online' },
  { id: 'NEEDS_PAIRING', label: 'Needs Pairing' },
  { id: 'UNDER_REVIEW', label: 'Under Review' },
  { id: 'COOLDOWN', label: 'Cooldown' },
  { id: 'DISCONNECTED', label: 'Disconnected' },
];

export interface FleetControlToolbarProps {
  readonly statusFilter: FleetFilterTab;
  readonly counts: Record<FleetFilterTab, number>;
  readonly searchQuery: string;
  readonly onFilterChange: (tab: FleetFilterTab) => void;
  readonly onSearchChange: (query: string) => void;
}

export const FleetControlToolbar: React.FC<FleetControlToolbarProps> = ({
  statusFilter,
  counts,
  searchQuery,
  onFilterChange,
  onSearchChange,
}) => {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3"
      data-testid="fleet-control-toolbar"
    >
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Fleet status filters">
        {FILTER_OPTIONS.map(option => {
          const active = statusFilter === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onFilterChange(option.id)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                active
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {option.label} ({counts[option.id] ?? 0})
            </button>
          );
        })}
      </div>

      <div className="relative w-full sm:w-72">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          placeholder="Search SIM label, role, or ***digits..."
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
      </div>
    </div>
  );
};
