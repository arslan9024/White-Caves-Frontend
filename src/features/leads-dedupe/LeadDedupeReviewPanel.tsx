/**
 * LeadDedupeReviewPanel.tsx — Main Lead Deduplication & Quarantine Review UI.
 * AEG-042 (< 350 lines) | AEG-041 (zero new Context) | Zero inline styles
 */

import React from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  GitMerge,
  Loader2,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { DedupeClusterTable } from './DedupeClusterTable';
import { QuarantineReviewTable } from './QuarantineReviewTable';
import { useLeadDedupeQueue } from './useLeadDedupeQueue';

export const LeadDedupeReviewPanel: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    limit,
    offset,
    loading,
    error,
    data,
    inFlightIds,
    refresh,
    nextPage,
    prevPage,
    mergeCluster,
    resolveQuarantine,
  } = useLeadDedupeQueue();

  const collisionTotal = data?.duplicateCollisionTotal ?? 0;
  const quarantineTotal = data?.phoneQuarantinedTotal ?? 0;
  const currentTotal = activeTab === 'clusters' ? collisionTotal : quarantineTotal;
  const hasNext = offset + limit < currentTotal;
  const hasPrev = offset > 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Lead Deduplication &amp; Quarantine Review
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Merge duplicate phone collision clusters and resolve quarantined phone records with
            AEG-043-P masked diagnostics.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Queue
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setActiveTab('clusters')}
          className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
            activeTab === 'clusters'
              ? 'border-red-500 bg-red-50/40 ring-1 ring-red-500'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <GitMerge className="h-4 w-4 text-red-600" />
              Duplicate Phone Collisions
            </div>
            <div className="mt-1 text-2xl font-bold text-slate-900">
              {collisionTotal.toLocaleString()}
            </div>
          </div>
          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
            Cluster Tab
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('quarantine')}
          className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
            activeTab === 'quarantine'
              ? 'border-red-500 bg-red-50/40 ring-1 ring-red-500'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <ShieldAlert className="h-4 w-4 text-amber-600" />
              Quarantined Phone Records
            </div>
            <div className="mt-1 text-2xl font-bold text-slate-900">
              {quarantineTotal.toLocaleString()}
            </div>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            Quarantine Tab
          </span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {loading && !data ? (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-red-600" />
          <span className="ml-3 text-sm font-medium text-slate-600">
            Loading deduplication queue...
          </span>
        </div>
      ) : activeTab === 'clusters' ? (
        <DedupeClusterTable
          clusters={data?.clusters ?? []}
          inFlightIds={inFlightIds}
          onMergeCluster={cluster => void mergeCluster(cluster)}
        />
      ) : (
        <QuarantineReviewTable
          items={data?.quarantineItems ?? []}
          inFlightIds={inFlightIds}
          onResolve={(leadId, action, overridePhone) =>
            void resolveQuarantine(leadId, action, overridePhone)
          }
        />
      )}

      <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-600">
        <span>
          Showing offset {offset + 1}–{Math.min(offset + limit, Math.max(offset + 1, currentTotal))}{' '}
          of {currentTotal.toLocaleString()}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!hasPrev || loading}
            onClick={prevPage}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <button
            type="button"
            disabled={!hasNext || loading}
            onClick={nextPage}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeadDedupeReviewPanel;
