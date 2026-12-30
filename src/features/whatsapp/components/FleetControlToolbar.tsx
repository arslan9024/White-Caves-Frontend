// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetControlToolbar.tsx
// AEGIS V6.0 | Fleet Control Panel Wrapper (< 150 lines, AEG-042)
// ============================================================================

import React from 'react';
import { Search } from 'lucide-react';
import type { FleetFilterTab, FleetRoleFilter } from '../types/fleet.types';

const STATUS_OPTIONS: readonly { id: FleetFilterTab; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'READY', label: 'Online' },
  { id: 'NEEDS_PAIRING', label: 'Needs Pairing' },
  { id: 'UNDER_REVIEW', label: 'Under Review' },
  { id: 'COOLDOWN', label: 'Cooldown' },
  { id: 'DISCONNECTED', label: 'Disconnected' },
];

const ROLE_OPTIONS: readonly { id: string; label: string }[] = [
  { id: 'ALL', label: 'All Roles' },
  { id: 'MASTER', label: 'Master' },
  { id: 'HUNTER', label: 'Hunter' },
  { id: 'EMPLOYEE', label: 'Employee' },
];

export interface FleetControlToolbarProps {
  readonly statusFilter: FleetFilterTab;
  readonly roleFilter?: FleetRoleFilter;
  readonly counts: Record<FleetFilterTab, number>;
  readonly searchQuery: string;
  readonly onFilterChange: (tab: FleetFilterTab) => void;
  readonly onRoleFilterChange?: (role: FleetRoleFilter) => void;
  readonly onSearchChange: (query: string) => void;
}

export const FleetControlToolbar: React.FC<FleetControlToolbarProps> = ({
  statusFilter,
  roleFilter = 'ALL',
  counts,
  searchQuery,
  onFilterChange,
  onRoleFilterChange,
  onSearchChange,
}) => {
  return (
    <div
      data-testid="fleet-control-toolbar"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Search SIMs..."
          aria-label="Search SIMs"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {onRoleFilterChange && (
          <select
            aria-label="Fleet role filters"
            value={roleFilter}
            onChange={e => onRoleFilterChange(e.target.value as FleetRoleFilter)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-red-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            {ROLE_OPTIONS.map(o => (
              <option key={o.id} value={o.id}>
                Role: {o.label}
              </option>
            ))}
          </select>
        )}

        <select
          aria-label="Fleet status filters"
          value={statusFilter}
          onChange={e => onFilterChange(e.target.value as FleetFilterTab)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-red-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          {STATUS_OPTIONS.map(o => (
            <option key={o.id} value={o.id}>
              {o.label} ({counts[o.id] ?? 0})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
