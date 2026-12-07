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
  AlertTriangle,
} from 'lucide-react';
import type { AegisHealthSnapshot } from './serverStatus.fp';
import { TuiCampaignResultsCard } from './TuiCampaignResultsCard';
import { TuiCampaignPartsTable } from './TuiCampaignPartsTable';
import { TuiLiveCampaignMonitor } from './TuiLiveCampaignMonitor';
import { useDh2Campaigns } from './useDh2Campaigns';

interface TuiLindaCampaignsPanelProps {
  snapshot: AegisHealthSnapshot | null;
  isConfidential: boolean;
  executing: boolean;
  onExecuteCommand: (command: string) => void;
}

export const TuiLindaCampaignsPanel: React.FC<TuiLindaCampaignsPanelProps> = React.memo(
  ({ snapshot, isConfidential, executing, onExecuteCommand }) => {
    const [overrideQuietHours, setOverrideQuietHours] = React.useState(true);
    const {
      parts,
      apiCampaigns,
      diagnose,
      busyPartId,
      actionFeedback,
      lastRefreshedAt,
      refreshDiagnose,
      savePart,
      deletePart,
      bulkToggleStatus,
      togglePauseResume,
      handleRunPart7Sync,
      handleRetryFailed,
    } = useDh2Campaigns();
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formPartNum, setFormPartNum] = useState('4');
    const [formTitle, setFormTitle] = useState('');
    const [formArea, setFormArea] = useState('DAMAC Hills 2');
    const [formClusters, setFormClusters] = useState('All 38 DH2 Clusters');
    const [statusFilter, setStatusFilter] = useState<
      'ALL' | 'RUNNING' | 'PAUSED' | 'READY' | 'DRAFT'
    >('ALL');
    const [areaFilter, setAreaFilter] = useState<string>('ALL');
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

    // form handlers below

    const handleSavePart = useCallback(
      async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formTitle.trim()) return;
        const partNumber = Number(formPartNum) || parts.length + 1;
        await savePart(editingId, {
          partNumber,
          title: formTitle.trim(),
          area: formArea.trim() || 'DAMAC Hills 2',
          clusters: formClusters.trim() || 'All Clusters',
        });
        setShowForm(false);
        setEditingId(null);
        setFormTitle('');
      },
      [editingId, formArea, formClusters, formPartNum, formTitle, parts.length, savePart]
    );

    const handleDeletePart = useCallback(
      async (id: string) => {
        await deletePart(id);
        setConfirmDeleteId(null);
      },
      [deletePart]
    );

    const availableAreas = Array.from(new Set(parts.map(p => p.area || 'DAMAC Hills 2')));
    const filteredParts = parts.filter(p => {
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      const matchesArea = areaFilter === 'ALL' || (p.area || 'DAMAC Hills 2') === areaFilter;
      return matchesStatus && matchesArea;
    });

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
              {lastRefreshedAt && (
                <span className="text-[11px] font-mono text-slate-400">
                  Synced {lastRefreshedAt}
                </span>
              )}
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
                onClick={() => setOverrideQuietHours(prev => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border ${
                  overrideQuietHours
                    ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                }`}
              >
                <span>
                  {overrideQuietHours ? 'Quiet Hours: OFF (24/7)' : 'Quiet Hours: ON (09-20)'}
                </span>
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
          {diagnose &&
            ((!overrideQuietHours && diagnose.withinDubaiQuietHours) ||
              diagnose.connectedSimsCount === 0) && (
              <div className="flex items-center gap-2 text-[11px] font-mono px-3 py-2 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
                <span>
                  {diagnose.connectedSimsCount === 0
                    ? 'No WhatsApp SIMs connected — outbound messages are queued until a SIM is online.'
                    : 'Dubai Quiet Hours active — outbound campaign dispatches are paused until morning.'}
                </span>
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
              <span>CAMPAIGN PARTS</span>
              <select
                value={areaFilter}
                onChange={e => setAreaFilter(e.target.value)}
                aria-label="Filter by Area"
                className="px-2 py-1 rounded text-[11px] font-mono border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="ALL">All Areas</option>
                {availableAreas.map(area => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', 'RUNNING', 'PAUSED', 'READY', 'DRAFT'] as const).map(status => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-2 py-1 rounded text-[10px] font-mono border ${
                    statusFilter === status
                      ? 'border-[#E31E24] bg-[#E31E24]/10 text-[#E31E24]'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  {status}
                </button>
              ))}
              <button
                type="button"
                onClick={() => void bulkToggleStatus('PAUSED')}
                className="px-2 py-1 rounded text-[10px] font-mono border border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
              >
                Pause All
              </button>
              <button
                type="button"
                onClick={() => void bulkToggleStatus('RUNNING')}
                className="px-2 py-1 rounded text-[10px] font-mono border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
              >
                Resume All
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setFormPartNum(String(parts.length + 1));
                  setFormTitle('');
                  setFormArea(areaFilter === 'ALL' ? 'DAMAC Hills 2' : areaFilter);
                  setFormClusters('All Clusters');
                  setShowForm(v => !v);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-slate-200 dark:border-slate-700 hover:border-emerald-500"
              >
                <Plus className="w-3 h-3 text-emerald-500" />
                <span>Add Part</span>
              </button>
            </div>
          </div>

          {showForm && (
            <form
              onSubmit={handleSavePart}
              className="grid grid-cols-1 sm:grid-cols-5 gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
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
                placeholder="Area (e.g. DAMAC Hills 2)"
                value={formArea}
                onChange={e => setFormArea(e.target.value)}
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

          <TuiCampaignPartsTable
            parts={filteredParts}
            busyPartId={busyPartId}
            confirmDeleteId={confirmDeleteId}
            onSyncPart7={id => void handleRunPart7Sync(id, overrideQuietHours)}
            onRetryFailed={(partNum, id) => void handleRetryFailed(partNum, id, overrideQuietHours)}
            onTogglePauseResume={part => void togglePauseResume(part, overrideQuietHours)}
            onEdit={part => {
              setEditingId(part.id);
              setFormPartNum(String(part.partNumber));
              setFormTitle(part.title);
              setFormArea(part.area || 'DAMAC Hills 2');
              setFormClusters(part.clusters);
              setShowForm(true);
            }}
            onRequestDelete={setConfirmDeleteId}
            onConfirmDelete={id => void handleDeletePart(id)}
          />
        </section>
      </div>
    );
  }
);
