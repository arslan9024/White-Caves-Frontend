import React from 'react';
import { Database, Eye, EyeOff } from 'lucide-react';
import { REGISTRY_TABS } from './hq.constants';
import type { HubRegistryCounts, MaskedRegistryRow, RegistryTabId } from './hq.types';

interface SharedRegistryDrawerProps {
  activeTab: RegistryTabId;
  onSelectTab: (tab: RegistryTabId) => void;
  counts: HubRegistryCounts;
  rows: MaskedRegistryRow[];
  revealSensitive: boolean;
  onToggleReveal: () => void;
}

export const SharedRegistryDrawer: React.FC<SharedRegistryDrawerProps> = ({
  activeTab,
  onSelectTab,
  counts,
  rows,
  revealSensitive,
  onToggleReveal,
}) => {
  return (
    <section
      data-testid="shared-registry-drawer"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-[#E31E24]" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Level 2 DAG Shared Registries
          </h2>
        </div>
        <button
          type="button"
          data-testid="toggle-privacy-mask-btn"
          onClick={onToggleReveal}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          {revealSensitive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {revealSensitive ? 'Mask Contacts & Units' : 'Reveal Masked Fields'}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {REGISTRY_TABS.map(tab => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              data-testid={`registry-tab-${tab.id}`}
              onClick={() => onSelectTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                active
                  ? 'bg-[#E31E24] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {tab.label} ({counts[tab.id]})
            </button>
          );
        })}
      </div>

      <div className="space-y-2">
        {rows.map(row => (
          <div
            key={row.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5"
          >
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                {row.primaryLabel}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {row.secondaryLabel} · {row.maskedDetail}
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              {row.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
