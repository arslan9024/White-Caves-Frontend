import React, { memo, useState } from 'react';
import {
  Building2,
  CalendarCheck,
  FileSpreadsheet,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import type { LindaThread } from '../../services/lindaSocket.service';

export type LindaDrawerTab = 'profile' | 'units' | 'actions';

export interface LindaContextDrawerProps {
  thread: LindaThread | null;
  isOpen: boolean;
  onClose: () => void;
  onQuickAction: (threadId: string, action: 'book_viewing' | 'send_pdc_quote') => void;
}

const TABS: ReadonlyArray<{ id: LindaDrawerTab; label: string }> = [
  { id: 'profile', label: 'Lead Profile' },
  { id: 'units', label: 'Matched Units' },
  { id: 'actions', label: 'Quick Actions' },
];

export const LindaContextDrawer: React.FC<LindaContextDrawerProps> = memo(
  ({ thread, isOpen, onClose, onQuickAction }) => {
    const [activeTab, setActiveTab] = useState<LindaDrawerTab>('profile');
    const [actionFeedback, setActionFeedback] = useState<string | null>(null);

    if (!thread) return null;

    const handleAction = (action: 'book_viewing' | 'send_pdc_quote', label: string) => {
      onQuickAction(thread.id, action);
      setActionFeedback(`${label} triggered for ${thread.leadName}`);
      setTimeout(() => setActionFeedback(null), 3000);
    };

    return (
      <aside
        aria-label="Linda Context Drawer"
        className={`${
          isOpen ? 'fixed inset-y-0 end-0 z-40 flex' : 'hidden'
        } h-full w-[340px] shrink-0 flex-col border-s border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] shadow-xl xl:static xl:flex xl:shadow-none`}
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            Context &amp; Guardrails
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-500 hover:bg-slate-100 xl:hidden"
            aria-label="Close Context Drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 Tabs */}
        <div className="grid grid-cols-3 border-b border-[#E2E8F0] bg-slate-50">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 py-2.5 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-[#E31E24] bg-[#FFFFFF] text-[#E31E24]'
                    : 'border-transparent text-slate-500 hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-4 text-xs">
          {activeTab === 'profile' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-slate-50 p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F172A] text-white">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-bold text-[#0F172A]">{thread.leadName}</p>
                  <p className="font-mono text-[11px] text-slate-500">{thread.phoneMask}</p>
                </div>
              </div>

              <div className="rounded-lg border border-[#E2E8F0] p-3">
                <p className="mb-1 text-[11px] font-semibold uppercase text-slate-400">
                  AI Intent Summary
                </p>
                <p className="leading-relaxed text-slate-700">{thread.intentSummary}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-[#E2E8F0] p-2.5">
                  <p className="text-[10px] text-slate-400">Budget</p>
                  <p className="font-bold text-[#0F172A]">
                    AED {thread.budgetAed.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E2E8F0] p-2.5">
                  <p className="text-[10px] text-slate-400">SLA Timer</p>
                  <p className="font-bold text-[#E31E24]">{thread.slaRemainingMin} min</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'units' && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>Unit IDs masked per AEG-043-P</span>
              </div>
              {thread.matchedUnits.map((unit) => (
                <div
                  key={unit.id}
                  className="rounded-lg border border-[#E2E8F0] p-3 transition-colors hover:border-slate-300"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
                      <Building2 className="h-3.5 w-3.5 text-[#E31E24]" />
                      {unit.cluster}
                    </span>
                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      {unit.matchScore}% Match
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-slate-500">{unit.unitMask}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600">
                    <span>{unit.bedrooms} BR • {unit.cheques}</span>
                    <span className="font-semibold text-[#0F172A]">
                      AED {unit.priceAed.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'actions' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => handleAction('book_viewing', 'Book Viewing')}
                className="flex w-full items-center gap-2.5 rounded-lg border border-[#E2E8F0] p-3 text-start font-semibold text-[#0F172A] hover:border-[#0F172A] hover:bg-slate-50"
              >
                <CalendarCheck className="h-4 w-4 text-[#E31E24]" />
                <div>
                  <p>Book Viewing</p>
                  <p className="text-[11px] font-normal text-slate-500">
                    Reserve DAMAC Hills 2 slot &amp; send pin
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleAction('send_pdc_quote', 'Send PDC Quote')}
                className="flex w-full items-center gap-2.5 rounded-lg border border-[#E2E8F0] p-3 text-start font-semibold text-[#0F172A] hover:border-[#0F172A] hover:bg-slate-50"
              >
                <FileSpreadsheet className="h-4 w-4 text-[#0F172A]" />
                <div>
                  <p>Send PDC Quote</p>
                  <p className="text-[11px] font-normal text-slate-500">
                    Generate 1–4 cheque Ejari breakdown
                  </p>
                </div>
              </button>

              {actionFeedback && (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 p-2.5 text-[11px] font-medium text-emerald-700">
                  {actionFeedback}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    );
  }
);

LindaContextDrawer.displayName = 'LindaContextDrawer';
