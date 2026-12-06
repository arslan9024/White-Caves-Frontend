import React, { memo, useMemo, useState } from 'react';
import { Search, AlertTriangle, Bot, Clock, MessageSquare } from 'lucide-react';
import type { LindaThread, LindaThreadStatus } from '../../services/lindaSocket.service';

export type LindaFilterTab = 'all' | LindaThreadStatus;

export interface LindaThreadSidebarProps {
  threads: LindaThread[];
  selectedThreadId: string;
  onSelectThread: (threadId: string) => void;
}

const FILTER_TABS: ReadonlyArray<{ id: LindaFilterTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'needs_approval', label: 'Needs Approval' },
  { id: 'escalated', label: 'Escalated' },
  { id: 'bot_active', label: 'Active' },
];

const STATUS_BADGE: Record<LindaThreadStatus, { label: string; bg: string; text: string }> = {
  needs_approval: { label: 'Approval', bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700' },
  escalated: { label: 'Escalated', bg: 'bg-red-50 border-red-200', text: 'text-[#E31E24]' },
  bot_active: { label: 'Bot Active', bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700' },
};

export const LindaThreadSidebar: React.FC<LindaThreadSidebarProps> = memo(
  ({ threads, selectedThreadId, onSelectThread }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<LindaFilterTab>('all');

    const filteredThreads = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      return threads.filter((t) => {
        if (activeFilter !== 'all' && t.status !== activeFilter) return false;
        if (!q) return true;
        return (
          t.leadName.toLowerCase().includes(q) ||
          t.lastMessage.toLowerCase().includes(q) ||
          t.preferredArea.toLowerCase().includes(q)
        );
      });
    }, [threads, searchQuery, activeFilter]);

    return (
      <aside
        aria-label="Linda Conversation Queue"
        className="flex h-full w-full flex-col border-e border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A]"
      >
        <div className="border-b border-[#E2E8F0] px-3 py-3">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#E31E24]" />
              <h2 className="text-sm font-bold tracking-tight text-[#0F172A]">
                WhatsApp Queue
              </h2>
            </div>
            <span className="rounded-full bg-[#0F172A] px-2 py-0.5 text-[11px] font-semibold text-white">
              {filteredThreads.length}
            </span>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute start-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lead or area..."
              className="w-full rounded-md border border-[#E2E8F0] bg-slate-50 py-1.5 pe-3 ps-8 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F172A] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1">
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
          {filteredThreads.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-10 text-center text-xs text-slate-400">
              No conversations match this filter.
            </div>
          ) : (
            filteredThreads.map((thread) => {
              const isSelected = thread.id === selectedThreadId;
              const badge = STATUS_BADGE[thread.status];
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => onSelectThread(thread.id)}
                  className={`flex w-full flex-col gap-1.5 px-3 py-3 text-start transition-colors ${
                    isSelected
                      ? 'border-s-4 border-s-[#E31E24] bg-slate-50'
                      : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-[#0F172A]">
                      {thread.leadName}
                    </span>
                    <span className="shrink-0 text-[10px] text-slate-400">
                      {thread.lastTimestamp}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-[11px] leading-snug text-slate-600">
                    {thread.lastMessage}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${badge.bg} ${badge.text}`}
                    >
                      {thread.status === 'escalated' ? (
                        <AlertTriangle className="h-2.5 w-2.5" />
                      ) : thread.status === 'bot_active' ? (
                        <Bot className="h-2.5 w-2.5" />
                      ) : (
                        <Clock className="h-2.5 w-2.5" />
                      )}
                      {badge.label}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {thread.slaRemainingMin <= 5 && (
                        <span className="text-[10px] font-semibold text-[#E31E24]">
                          SLA {thread.slaRemainingMin}m
                        </span>
                      )}
                      {thread.unreadCount > 0 && (
                        <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E31E24] px-1 text-[10px] font-bold text-white">
                          {thread.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    );
  }
);

LindaThreadSidebar.displayName = 'LindaThreadSidebar';
