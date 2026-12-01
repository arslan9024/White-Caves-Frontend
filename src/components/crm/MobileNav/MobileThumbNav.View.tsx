import React from 'react';
import { Building2, Calendar, Kanban, MessageSquare, Mic } from 'lucide-react';

export interface MobileThumbNavViewProps {
  activeTab: 'inbox' | 'viewings' | 'units' | 'deals' | 'nina';
  onSelect: (tab: MobileThumbNavViewProps['activeTab']) => void;
}

const TABS = [
  { id: 'inbox', label: 'Inbox', icon: MessageSquare },
  { id: 'viewings', label: 'Viewings', icon: Calendar },
  { id: 'units', label: 'Units', icon: Building2 },
  { id: 'deals', label: 'Deals', icon: Kanban },
  { id: 'nina', label: 'Nina', icon: Mic },
] as const;

export const MobileThumbNavView: React.FC<MobileThumbNavViewProps> = ({ activeTab, onSelect }) => (
  <nav
    aria-label="Mobile field navigation"
    style={{ zIndex: 'var(--z-sticky, 100)' as unknown as number }}
    className="md:hidden fixed bottom-0 left-0 right-0 bg-[var(--bg-canvas)] border-t border-[var(--border-subtle)] flex justify-around py-2"
  >
    {TABS.map(({ id, label, icon: Icon }) => (
      <button
        key={id}
        type="button"
        onClick={() => onSelect(id)}
        className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
          activeTab === id ? 'text-[var(--wc-red)]' : 'text-[var(--text-muted)]'
        }`}
      >
        <Icon className="w-4 h-4" />
        <span>{label}</span>
      </button>
    ))}
  </nav>
);

export default MobileThumbNavView;
