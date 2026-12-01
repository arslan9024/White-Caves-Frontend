import React from 'react';
import { Keyboard, X } from 'lucide-react';

export interface ShortcutCheatSheetViewProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: 'Ctrl + K', desc: 'Open Global Command Search' },
  { keys: 'Alt + N', desc: 'Toggle Nina Executive AI Dock' },
  { keys: '?', desc: 'Open Keyboard Shortcut Cheat-Sheet' },
];

export const ShortcutCheatSheetView: React.FC<ShortcutCheatSheetViewProps> = ({
  open,
  onClose,
}) => {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-label="Keyboard Shortcuts"
      style={{ zIndex: 'var(--z-modal, 700)' as unknown as number }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)]">
            <Keyboard className="w-4 h-4 text-[var(--wc-red)]" /> Keyboard Shortcuts
          </div>
          <button type="button" onClick={onClose} aria-label="Close shortcuts">
            <X className="w-4 h-4 text-[var(--text-muted)]" />
          </button>
        </div>
        <div className="space-y-2 text-xs">
          {SHORTCUTS.map(s => (
            <div
              key={s.keys}
              className="flex items-center justify-between py-1.5 border-b border-[var(--border-subtle)]"
            >
              <span className="text-[var(--text-secondary)]">{s.desc}</span>
              <kbd className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono">
                {s.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShortcutCheatSheetView;
