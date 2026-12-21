// src/pages/serverStatus/whatsappFleet/WhatsAppFleetFilterBar.tsx (< 350 lines | AEG-042)
import React from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import type {
  FleetRoleTierFilter,
  FleetStatusFilter,
} from '../../../features/whatsapp-fleet/utils/filterFleetSims.fp';

interface WhatsAppFleetFilterBarProps {
  readonly searchQuery: string;
  readonly statusFilter: FleetStatusFilter;
  readonly roleTierFilter: FleetRoleTierFilter;
  readonly shownCount: number;
  readonly totalCount: number;
  readonly onSearchChange: (value: string) => void;
  readonly onStatusChange: (value: FleetStatusFilter) => void;
  readonly onRoleTierChange: (value: FleetRoleTierFilter) => void;
  readonly onReset: () => void;
}

export const WhatsAppFleetFilterBar: React.FC<WhatsAppFleetFilterBarProps> = ({
  searchQuery,
  statusFilter,
  roleTierFilter,
  shownCount,
  totalCount,
  onSearchChange,
  onStatusChange,
  onRoleTierChange,
  onReset,
}) => {
  const isFiltered =
    searchQuery.trim().length > 0 || statusFilter !== 'ALL' || roleTierFilter !== 'ALL';

  return (
    <div
      data-testid="whatsapp-fleet-filter-bar"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 px-3.5 py-2.5"
    >
      <div className="flex flex-1 flex-wrap items-center gap-2.5 min-w-[260px]">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search SIM ID, ***0056, persona, or role..."
            aria-label="Search fleet SIMs"
            data-testid="fleet-search-input"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 py-1.5 pl-8 pr-8 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-red-500 focus:outline-none"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              data-testid="fleet-search-clear"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <select
          value={statusFilter}
          onChange={e => onStatusChange(e.target.value as FleetStatusFilter)}
          aria-label="Filter by SIM status"
          data-testid="fleet-status-filter"
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
        >
          <option value="ALL">Status: ALL</option>
          <option value="READY">READY</option>
          <option value="NEEDS_PAIRING">NEEDS_PAIRING</option>
          <option value="DISCONNECTED">DISCONNECTED</option>
          <option value="UNDER_REVIEW">UNDER_REVIEW</option>
        </select>

        <select
          value={roleTierFilter}
          onChange={e => onRoleTierChange(e.target.value as FleetRoleTierFilter)}
          aria-label="Filter by SIM role or tier"
          data-testid="fleet-role-filter"
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
        >
          <option value="ALL">Role: ALL</option>
          <option value="MASTER">MASTER</option>
          <option value="AI_CAMPAIGN">AI_CAMPAIGN</option>
          <option value="AGENT_HUNTER">AGENT_HUNTER</option>
        </select>
      </div>

      <div className="flex items-center gap-2.5">
        <span
          data-testid="fleet-filter-count"
          className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300"
        >
          Showing {shownCount} of {totalCount} SIMs
        </span>

        {isFiltered && (
          <button
            type="button"
            onClick={onReset}
            data-testid="fleet-filter-reset"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset filters</span>
          </button>
        )}
      </div>
    </div>
  );
};
