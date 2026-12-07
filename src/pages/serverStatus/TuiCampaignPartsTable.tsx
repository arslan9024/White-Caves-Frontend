// src/pages/serverStatus/TuiCampaignPartsTable.tsx
import React from 'react';
import { Activity, Pause, Pencil, Play, RefreshCw, Trash2 } from 'lucide-react';
import type { Dh2CampaignPart } from './tuiCampaigns.fp';

interface TuiCampaignPartsTableProps {
  parts: Dh2CampaignPart[];
  busyPartId: string | null;
  confirmDeleteId: string | null;
  onSyncPart7: (partId: string) => void;
  onRetryFailed: (partNumber: number, partId: string) => void;
  onTogglePauseResume: (part: Dh2CampaignPart) => void;
  onEdit: (part: Dh2CampaignPart) => void;
  onRequestDelete: (partId: string | null) => void;
  onConfirmDelete: (partId: string) => void;
}

export const TuiCampaignPartsTable: React.FC<TuiCampaignPartsTableProps> = React.memo(
  ({
    parts,
    busyPartId,
    confirmDeleteId,
    onSyncPart7,
    onRetryFailed,
    onTogglePauseResume,
    onEdit,
    onRequestDelete,
    onConfirmDelete,
  }) => (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs font-mono">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
            <th className="py-2 pr-3">Part</th>
            <th className="py-2 pr-3">Campaign &amp; Area</th>
            <th className="py-2 pr-3">Status</th>
            <th className="py-2 pr-3">Progress</th>
            <th className="py-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {parts.map(part => {
            const isRunning = part.status === 'RUNNING';
            const pct =
              part.totalCount > 0
                ? Math.min(100, Math.round((part.sentCount / part.totalCount) * 100))
                : 0;
            return (
              <tr key={part.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-950/40">
                <td className="py-2.5 pr-3 font-semibold whitespace-nowrap">#{part.partNumber}</td>
                <td className="py-2.5 pr-3 min-w-[220px]">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {part.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {part.area || 'DAMAC Hills 2'} · {part.clusters}
                  </div>
                </td>
                <td className="py-2.5 pr-3 whitespace-nowrap">
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded ${
                      isRunning
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : part.status === 'PAUSED'
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {part.status}
                  </span>
                </td>
                <td className="py-2.5 pr-3 min-w-[180px]">
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mb-1">
                    Sent {part.sentCount}/{part.totalCount} ({pct}%)
                    {typeof part.queuedCount === 'number' && ` · Q:${part.queuedCount}`}
                    {typeof part.failedCount === 'number' && part.failedCount > 0 && (
                      <span className="text-[#E31E24]"> · F:{part.failedCount}</span>
                    )}
                  </div>
                  <progress
                    value={pct}
                    max={100}
                    className={`w-full max-w-[180px] h-1.5 rounded-full overflow-hidden ${
                      isRunning ? 'accent-emerald-500' : 'accent-amber-500'
                    }`}
                  />
                </td>
                <td className="py-2.5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    {part.partNumber === 7 && (
                      <button
                        type="button"
                        disabled={busyPartId === part.id}
                        onClick={() => onSyncPart7(part.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] border border-purple-500/40 text-purple-600 dark:text-purple-400 hover:bg-purple-500/10 disabled:opacity-45"
                        title="Analyze Imran (+971554206562) & Master (+971589969886) chat and dispatch"
                      >
                        <Activity className="w-3 h-3" />
                        <span>Sync Imran</span>
                      </button>
                    )}
                    {(part.partNumber === 1 ||
                      part.partNumber === 6 ||
                      part.partNumber === 7 ||
                      part.partNumber === 8) && (
                      <button
                        type="button"
                        disabled={busyPartId === part.id}
                        onClick={() => onRetryFailed(part.partNumber, part.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-500 disabled:opacity-45"
                        title="Retry failed recipients"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Retry</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyPartId === part.id}
                      onClick={() => onTogglePauseResume(part)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] border disabled:opacity-45 ${
                        isRunning
                          ? 'border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10'
                          : 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10'
                      }`}
                    >
                      {isRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      <span>{isRunning ? 'Pause' : 'Resume'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(part)}
                      className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-sky-500"
                      title="Edit Part"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    {confirmDeleteId === part.id ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onConfirmDelete(part.id)}
                          className="px-2 py-1 rounded bg-[#E31E24] text-white text-[10px] hover:bg-red-700"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDelete(null)}
                          className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-[10px]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRequestDelete(part.id)}
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#E31E24]"
                        title="Delete Part"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  )
);
