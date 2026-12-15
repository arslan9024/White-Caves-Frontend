// src/pages/serverStatus/ActionQueuesView.tsx
import React from 'react';
import { ListOrdered } from 'lucide-react';

const FIFO_QUEUE_LANES = [
  {
    id: 'WC-KYC',
    title: 'KYC & AML Verification Queue',
    description: 'Emirates ID, Passport, Title Deed & POA verification actions',
    status: 'READY',
  },
  {
    id: 'WC-INV',
    title: 'Property Inventory & Hunter Queue',
    description: 'Unit verification, DEWA/cluster proof, and portal XML syndication',
    status: 'READY',
  },
  {
    id: 'WC-LEASE',
    title: 'Leasing & Ejari Queue',
    description: 'Viewing appointments, tenancy contracts, Ejari & PDC cheque ledger',
    status: 'READY',
  },
  {
    id: 'WC-FIN',
    title: 'Finance & Commission Queue',
    description: 'FTA 5% VAT invoices, commission splits, and hunter XP payouts',
    status: 'READY',
  },
] as const;

export const ActionQueuesView: React.FC = () => {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10 text-[#EF4444]">
          <ListOrdered className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Action Queues (FIFO)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All tasks &amp; executable actions are queued here, decoupled from the Object Tree
            (SSOT).
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {FIFO_QUEUE_LANES.map(lane => (
          <div
            key={lane.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-[#EF4444]">{lane.id}</span>
              <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                {lane.status}
              </span>
            </div>
            <h2 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {lane.title}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{lane.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
