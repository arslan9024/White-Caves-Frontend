import React from 'react';
import { CloudOff, RefreshCw } from 'lucide-react';

export interface OfflineSyncPillViewProps {
  online: boolean;
  queuedNotesCount: number;
  onSyncNow?: () => void;
}

export const OfflineSyncPillView: React.FC<OfflineSyncPillViewProps> = ({
  online,
  queuedNotesCount,
  onSyncNow,
}) => (
  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
    {online ? (
      <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
    ) : (
      <CloudOff className="w-3.5 h-3.5 text-[var(--wc-red)]" />
    )}
    <span className="text-[var(--text-primary)]">
      {online
        ? queuedNotesCount > 0
          ? `Syncing ${queuedNotesCount} viewing notes`
          : 'All notes synced'
        : `Offline · ${queuedNotesCount} queued`}
    </span>
    {online && queuedNotesCount > 0 && onSyncNow && (
      <button type="button" onClick={onSyncNow} className="text-[var(--wc-red)] font-semibold">
        Sync
      </button>
    )}
  </div>
);

export default OfflineSyncPillView;
