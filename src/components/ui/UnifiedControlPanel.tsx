// ============================================================================
// FILE: White-Caves-Frontend/src/components/ui/UnifiedControlPanel.tsx
// AEGIS V6.0 | Shared Unified Control Panel (< 150 lines, AEG-042)
// ============================================================================

import React from 'react';
import { Search } from 'lucide-react';

export interface UnifiedFilterOption {
  readonly id: string;
  readonly label: string;
  readonly count?: number;
}

export interface UnifiedFilterGroup {
  readonly id: string;
  readonly ariaLabel: string;
  readonly activeId: string;
  readonly options: readonly UnifiedFilterOption[];
  readonly onChange: (id: string) => void;
}

export interface UnifiedControlPanelProps {
  readonly title?: string;
  readonly searchQuery?: string;
  readonly searchPlaceholder?: string;
  readonly onSearchChange?: (query: string) => void;
  readonly filterGroups?: readonly UnifiedFilterGroup[];
  readonly actions?: React.ReactNode;
  readonly testId?: string;
}

export const UnifiedControlPanel: React.FC<UnifiedControlPanelProps> = ({
  title,
  searchQuery,
  searchPlaceholder = 'Search...',
  onSearchChange,
  filterGroups = [],
  actions,
  testId = 'unified-control-panel',
}) => {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs dark:border-slate-800 dark:bg-slate-950"
      data-testid={testId}
    >
      <div className="flex flex-wrap items-center gap-3">
        {title ? (
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
        ) : null}

        {filterGroups.map(group => (
          <div
            key={group.id}
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label={group.ariaLabel}
          >
            {group.options.map(option => {
              const active = group.activeId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => group.onChange(option.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {option.label}
                  {typeof option.count === 'number' ? ` (${option.count})` : ''}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {onSearchChange ? (
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery ?? ''}
              onChange={e => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-8 w-52 rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-900 placeholder-slate-400 focus:border-red-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
          </div>
        ) : null}
        {actions}
      </div>
    </div>
  );
};
