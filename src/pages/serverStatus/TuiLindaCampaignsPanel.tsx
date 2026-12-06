// src/pages/serverStatus/TuiLindaCampaignsPanel.tsx
import React, { useCallback, useState } from 'react';
import {
  Pause,
  Play,
  Plus,
  Pencil,
  Trash2,
  Radio,
  MapPin,
  Check,
  X,
  RefreshCw,
  Activity,
} from 'lucide-react';
import type { AegisHealthSnapshot } from './serverStatus.fp';
import type { Dh2CampaignPart } from './tuiCampaigns.fp';
import { TuiCampaignResultsCard } from './TuiCampaignResultsCard';
import { useDh2Campaigns } from './useDh2Campaigns';

interface TuiLindaCampaignsPanelProps {
  snapshot: AegisHealthSnapshot | null;
  isConfidential: boolean;
  executing: boolean;
  onExecuteCommand: (command: string) => void;
}

export const TuiLindaCampaignsPanel: React.FC<TuiLindaCampaignsPanelProps> = React.memo(
  ({ snapshot, isConfidential, executing, onExecuteCommand }) => {
    const {
      parts,
      apiCampaigns,
      diagnose,
      busyPartId,
      actionFeedback,
      refreshDiagnose,
      updateParts,
      togglePauseResume,
      handleRunPart7Sync,
      handleRetryFailed,
    } = useDh2Campaigns();
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formPartNum, setFormPartNum] = useState('4');
    const [formTitle, setFormTitle] = useState('');
    const [formClusters, setFormClusters] = useState('All 38 DH2 Clusters');

    // form handlers below

    const handleSavePart = useCallback(
      (e: React.FormEvent) => {
        e.preventDefault();
        if (!formTitle.trim()) return;
        const partNumber = Number(formPartNum) || parts.length + 1;
        if (editingId) {
          updateParts(
            parts.map(p =>
              p.id === editingId
                ? { ...p, partNumber, title: formTitle.trim(), clusters: formClusters.trim() }
                : p
            )
          );
        } else {
          const created: Dh2CampaignPart = {
            id: `dh2-part-${Date.now()}`,
            partNumber,
            title: formTitle.trim(),
            area: 'DAMAC Hills 2',
            clusters: formClusters.trim() || 'All 38 DH2 Clusters',
            status: 'DRAFT',
            sentCount: 0,
            totalCount: 100,
          };
          updateParts([...parts, created].sort((a, b) => a.partNumber - b.partNumber));
        }
        setShowForm(false);
        setEditingId(null);
        setFormTitle('');
      },
      [editingId, formClusters, formPartNum, formTitle, parts, updateParts]
    );

    const handleDeletePart = useCallback(
      (id: string) => {
        updateParts(parts.filter(p => p.id !== id));
      },
      [parts, updateParts]
    );

    const dh2Queued = snapshot?.dh2?.campaignQueueCount ?? 0;

    return (
      <div className="space-y-4">
        {/* All Campaigns Summary */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold">
              <Radio className="w-4 h-4 text-purple-500" />
              <span>ALL LINDA CAMPAIGNS</span>
            </div>
            <div className="flex items-center gap-2">
              {diagnose && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                  SIMs: {diagnose.connectedSimsCount}/{diagnose.totalSimsCount}
                  {diagnose.withinDubaiQuietHours ? ' · Quiet Hours' : ''}
                </span>
              )}
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                DH2 Queued: {dh2Queued}
              </span>
              <button
                type="button"
                onClick={() => void refreshDiagnose()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-slate-200 dark:border-slate-700 hover:border-sky-500"
              >
                <Activity className="w-3 h-3 text-sky-500" />
                <span>Diagnose P1/P6</span>
              </button>
              <button
                type="button"
                disabled={!isConfidential || executing}
                onClick={() => onExecuteCommand('dh2 queue')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-slate-200 dark:border-slate-700 hover:border-[#E31E24] disabled:opacity-45"
              >
                <Play className="w-3 h-3 text-[#E31E24]" />
                <span>Inspect DH2 Queue</span>
              </button>
            </div>
          </div>
          {actionFeedback && (
            <div className="text-[11px] font-mono px-2.5 py-1.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              {actionFeedback}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
              <div className="text-xs font-mono font-semibold">DAMAC Hills 2 (38 Clusters)</div>
              <div className="text-[11px] text-slate-500">
                {parts.filter(p => p.status === 'RUNNING').length} Running · {parts.length} Total
                Parts
              </div>
            </div>
            {apiCampaigns.slice(0, 2).map(c => (
              <div
                key={c.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5"
              >
                <div className="text-xs font-mono font-semibold truncate">{c.name}</div>
                <div className="text-[11px] text-emerald-500 font-mono">{c.status}</div>
              </div>
            ))}
          </div>
        </section>

        {/* DAMAC Hills 2 Parts CRUD */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold">
              <MapPin className="w-4 h-4 text-[#E31E24]" />
              <span>DAMAC HILLS 2 — CAMPAIGN PARTS</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setFormPartNum(String(parts.length + 1));
                setFormTitle('');
                setFormClusters('All 38 DH2 Clusters');
                setShowForm(v => !v);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-slate-200 dark:border-slate-700 hover:border-emerald-500"
            >
              <Plus className="w-3 h-3 text-emerald-500" />
              <span>Add DH2 Part</span>
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={handleSavePart}
              className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            >
              <input
                type="number"
                min={1}
                placeholder="Part #"
                value={formPartNum}
                onChange={e => setFormPartNum(e.target.value)}
                className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                required
              />
              <input
                type="text"
                placeholder="Part Title"
                value={formTitle}
                onChange={e => setFormTitle(e.target.value)}
                className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                required
              />
              <input
                type="text"
                placeholder="Target Clusters"
                value={formClusters}
                onChange={e => setFormClusters(e.target.value)}
                className="px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-emerald-600 text-white text-xs font-mono hover:bg-emerald-700"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{editingId ? 'Update' : 'Save'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs font-mono"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {parts.map(part => {
              const isRunning = part.status === 'RUNNING';
              return (
                <div
                  key={part.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-semibold">{part.title}</span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          isRunning
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : part.status === 'PAUSED'
                              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {part.status}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {part.clusters} · Sent {part.sentCount}/{part.totalCount}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {part.partNumber === 7 && (
                      <button
                        type="button"
                        disabled={busyPartId === part.id}
                        onClick={() => void handleRunPart7Sync(part.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono border border-purple-500/40 text-purple-600 dark:text-purple-400 hover:bg-purple-500/10 disabled:opacity-45"
                        title="Analyze Imran (+971554206562) & Master (+971589969886) chat and dispatch"
                      >
                        <Activity className="w-3 h-3" />
                        <span>Sync Imran</span>
                      </button>
                    )}
                    {(part.partNumber === 1 || part.partNumber === 6 || part.partNumber === 7) && (
                      <button
                        type="button"
                        disabled={busyPartId === part.id}
                        onClick={() => void handleRetryFailed(part.partNumber, part.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-500 disabled:opacity-45"
                        title="Retry failed recipients"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Retry</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyPartId === part.id}
                      onClick={() => void togglePauseResume(part)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-mono border disabled:opacity-45 ${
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
                      onClick={() => {
                        setEditingId(part.id);
                        setFormPartNum(String(part.partNumber));
                        setFormTitle(part.title);
                        setFormClusters(part.clusters);
                        setShowForm(true);
                      }}
                      className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-sky-500"
                      title="Edit Part"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePart(part.id)}
                      className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#E31E24]"
                      title="Delete Part"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Campaign Results */}
        <TuiCampaignResultsCard diagnose={diagnose} />
      </div>
    );
  }
);
