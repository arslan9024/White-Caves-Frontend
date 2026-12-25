import React, { FC, useState } from 'react';
import { Database, X } from 'lucide-react';

export interface RegistryCounts {
  readonly departments: number;
  readonly roles: number;
  readonly employees: number;
  readonly properties: number;
  readonly stakeholders: number;
  readonly leads: number;
  readonly deals: number;
}

export interface SharedDagRegistryDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly counts: RegistryCounts;
}

const REGISTRY_TABS: readonly { key: keyof RegistryCounts; label: string }[] = [
  { key: 'departments', label: 'Departments' },
  { key: 'roles', label: 'Roles' },
  { key: 'employees', label: 'Employees' },
  { key: 'properties', label: 'Properties' },
  { key: 'stakeholders', label: 'Stakeholders' },
  { key: 'leads', label: 'Leads' },
  { key: 'deals', label: 'Deals' },
];

export const SharedDagRegistryDrawer: FC<SharedDagRegistryDrawerProps> = ({
  open,
  onClose,
  counts,
}) => {
  const [activeTab, setActiveTab] = useState<keyof RegistryCounts>('departments');

  if (!open) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-40 w-full max-w-md border-l border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-[#E31E24]" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Level 2 Shared DAG Registries
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close registry drawer"
          className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {REGISTRY_TABS.map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              activeTab === tab.key
                ? 'bg-[#E31E24] text-white'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {tab.label} ({counts[tab.key]})
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
        <p className="font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {activeTab} Registry
        </p>
        <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
          {counts[activeTab].toLocaleString()}
        </p>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Synchronized across White-Caves-HQ and AICC-Sanctum via Level 2 DAG.
        </p>
      </div>
    </div>
  );
};
