// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetControlToolbar.tsx
// AEGIS V6.0 | Single Unified Filter & Search Bar (< 150 lines, AEG-042)
// ============================================================================

import React from 'react';
import { Search } from 'lucide-react';
import type { FleetFilterTab, FleetRoleFilter } from '../types/fleet.types';

const ROLE_OPTIONS: readonly { id: FleetRoleFilter; label: string }[] = [
  { id: 'ALL', label: 'All Roles' },
  { id: 'MASTER', label: 'MASTER' },
  { id: 'CAPTAIN', label: 'CAPTAIN' },
  { id: 'HUNTER', label: 'HUNTER' },
  { id: 'AGENT', label: 'AGENT' },
];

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
  readonly roleFilter: FleetRoleFilter;
  readonly counts: Record<FleetFilterTab, number>;
  readonly searchQuery: string;
  readonly onFilterChange: (tab: FleetFilterTab) => void;
  readonly onRoleFilterChange: (role: FleetRoleFilter) => void;
  readonly onSearchChange: (query: string) => void;
}

export const FleetControlToolbar: React.FC<FleetControlToolbarProps> = ({
  statusFilter,
  roleFilter,
  counts,
  searchQuery,
  onFilterChange,
  onRoleFilterChange,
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

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        <select
          aria-label="Filter by SIM role"
          value={roleFilter}
          onChange={e => onRoleFilterChange(e.target.value as FleetRoleFilter)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-slate-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          {ROLE_OPTIONS.map(option => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by SIM status"
          value={statusFilter}
          onChange={e => onFilterChange(e.target.value as FleetFilterTab)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-slate-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          {FILTER_OPTIONS.map(option => (
            <option key={option.id} value={option.id}>
              {option.label} ({counts[option.id] ?? 0})
            </option>
          ))}
        </select>

        <div className="relative w-full sm:w-64">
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
    </div>
  );
};
