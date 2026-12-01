import React, { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';

export interface CommandPaletteItem {
  id: string;
  category: 'unit' | 'lead' | 'ejari' | 'agent';
  label: string;
  subtitle: string;
  href: string;
}

interface CommandPaletteProps {
  items: CommandPaletteItem[];
  onSelect: (item: CommandPaletteItem) => void;
}

export function CommandPalette({ items, onSelect }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 8);
    return items
      .filter(
        i =>
          i.label.toLowerCase().includes(q) ||
          i.subtitle.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [items, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Global Command Palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 pt-24"
    >
      <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-4 shadow-2xl">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search units, +971 leads, Ejari numbers, AIAMS agents..."
            className="w-full text-sm text-slate-900 outline-none"
          />
          <button
            type="button"
            aria-label="Close command palette"
            onClick={() => setOpen(false)}
            className="rounded p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <ul className="mt-3 max-h-72 space-y-1 overflow-y-auto">
          {filtered.map(item => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => {
                  onSelect(item);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100"
              >
                <div>
                  <div className="font-medium text-slate-900">{item.label}</div>
                  <div className="text-xs text-slate-500">{item.subtitle}</div>
                </div>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                  {item.category}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
