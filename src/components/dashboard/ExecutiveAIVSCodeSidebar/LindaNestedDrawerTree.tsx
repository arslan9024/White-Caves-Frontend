import React, { memo, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { LindaViewTab } from '../../crm/LindaWhatsAppCRM/LindaWhatsAppCRM.types';

export interface LindaSubItem {
  id: string;
  label: string;
  badge: string;
  tab: LindaViewTab;
}

export interface LindaSubGroup {
  group: string;
  items: LindaSubItem[];
}

export const LINDA_DRAWER_GROUPS: ReadonlyArray<LindaSubGroup> = [
  {
    group: 'OPERATIONS',
    items: [
      { id: 'linda-inbox', label: 'Inbox & Live Chat', badge: '1', tab: 'whatsapp_web' },
      { id: 'linda-hot-leads', label: 'Hot Leads Queue', badge: '2', tab: 'all' },
      {
        id: 'linda-campaigns',
        label: 'Campaigns & Outreach (P1/P6/P7)',
        badge: '3',
        tab: 'outreach',
      },
      { id: 'linda-part7-imran', label: 'Part 7 — Imran & Master', badge: '7', tab: 'outreach' },
    ],
  },
  {
    group: 'AUTOMATION',
    items: [
      { id: 'linda-bot-health', label: 'Bot Health & QR', badge: '4', tab: 'sessions' },
      { id: 'linda-terminal', label: 'Terminal & Playbooks', badge: '5', tab: 'terminal' },
    ],
  },
  {
    group: 'GOVERNANCE',
    items: [
      { id: 'linda-pillars', label: '10 Pillars & Live Logs', badge: '6', tab: 'conversations' },
      { id: 'linda-md-access', label: 'MD Access & Approvals', badge: 'MD 7', tab: 'cobroke' },
    ],
  },
];

export interface LindaNestedDrawerTreeProps {
  isDark?: boolean;
  onSelectSubView: (tab: LindaViewTab, label: string) => void;
}

export const LindaNestedDrawerTree: React.FC<LindaNestedDrawerTreeProps> = memo(
  ({ onSelectSubView }) => {
    const [expanded, setExpanded] = useState(true);
    const [activeId, setActiveId] = useState('linda-inbox');

    return (
      <div
        data-testid="linda-nested-drawer-tree"
        className="ms-3 mt-1 mb-1.5 border-s border-slate-400/25 ps-2"
      >
        <button
          type="button"
          onClick={() => setExpanded(prev => !prev)}
          className="flex w-full items-center gap-1 bg-transparent px-1 py-0.5 text-start text-[10px] font-bold text-slate-400 hover:text-slate-200"
        >
          {expanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
          <span>LINDA WORKSPACE (7)</span>
        </button>

        {expanded && (
          <div className="mt-1 flex flex-col gap-1.5">
            {LINDA_DRAWER_GROUPS.map(section => (
              <div key={section.group}>
                <div className="px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider text-slate-500">
                  {section.group}
                </div>
                <div className="flex flex-col gap-0.5">
                  {section.items.map(item => {
                    const isActive = activeId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`right-sidebar-${item.id}`}
                        onClick={() => {
                          setActiveId(item.id);
                          onSelectSubView(item.tab, item.label);
                        }}
                        className={`flex w-full items-center justify-between rounded px-1.5 py-1 text-start text-[11px] transition-colors ${
                          isActive
                            ? 'bg-red-500/15 font-bold text-slate-50'
                            : 'font-medium text-slate-300 hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="truncate">{item.label}</span>
                        <span
                          className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                            isActive ? 'bg-red-500 text-white' : 'bg-slate-400/20 text-slate-400'
                          }`}
                        >
                          {item.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
);

LindaNestedDrawerTree.displayName = 'LindaNestedDrawerTree';
