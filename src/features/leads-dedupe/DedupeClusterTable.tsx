/**
 * DedupeClusterTable.tsx — Renders masked duplicate phone collision clusters,
 * candidate records, highlighted Survivor Preview, and locked one-click merge.
 * AEG-042 (< 350 lines) | AEG-043-P (Masked phones) | Zero inline styles
 */

import React from 'react';
import { CheckCircle2, GitMerge, Loader2, ShieldCheck, Users } from 'lucide-react';
import { computeSurvivorPreview } from './leadDedupe.fp';
import type { DedupeCollisionClusterDto } from './leadDedupe.types';

export interface DedupeClusterTableProps {
  readonly clusters: readonly DedupeCollisionClusterDto[];
  readonly inFlightIds: ReadonlySet<string>;
  readonly onMergeCluster: (cluster: DedupeCollisionClusterDto) => void;
}

export const DedupeClusterTable: React.FC<DedupeClusterTableProps> = ({
  clusters,
  inFlightIds,
  onMergeCluster,
}) => {
  if (clusters.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-500" />
        <h3 className="text-base font-semibold text-slate-900">No Duplicate Phone Collisions</h3>
        <p className="mt-1 text-sm text-slate-500">
          All duplicate phone clusters on this page have been resolved.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {clusters.map(cluster => {
        const preview = computeSurvivorPreview(cluster);
        const isMerging = inFlightIds.has(cluster.suggestedSurvivorId);

        return (
          <div
            key={cluster.suggestedSurvivorId}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-2.5 py-1 font-mono text-xs font-semibold text-white">
                  {cluster.canonicalPhoneMasked}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  {preview.candidateCount} candidate records
                </span>
              </div>

              <button
                type="button"
                disabled={isMerging || cluster.duplicateIds.length === 0}
                onClick={() => onMergeCluster(cluster)}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isMerging ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <GitMerge className="h-3.5 w-3.5" />
                )}
                {isMerging ? 'Merging Cluster...' : 'Merge Cluster'}
              </button>
            </div>

            <div className="border-b border-emerald-100 bg-emerald-50/60 px-5 py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                    Survivor Preview:
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    {preview.survivorName}
                  </span>
                  {preview.isPastClient && (
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                      Past Client
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-600">
                    Merged Deals:{' '}
                    <strong className="text-slate-900">{preview.totalDealHistory}</strong>
                  </span>
                  <span className="text-slate-300">|</span>
                  <div className="flex flex-wrap gap-1.5">
                    {preview.mergedRoles.length > 0 ? (
                      preview.mergedRoles.map(role => (
                        <span
                          key={role}
                          className="rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700"
                        >
                          {role}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">No roles assigned</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                <thead className="bg-white text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-2.5">Candidate Lead</th>
                    <th className="px-4 py-2.5">Masked Phone</th>
                    <th className="px-4 py-2.5">Roles</th>
                    <th className="px-4 py-2.5">Status / Source</th>
                    <th className="px-4 py-2.5 text-right">Deals</th>
                    <th className="px-5 py-2.5 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {cluster.members.map(member => {
                    const isSurvivor = member.id === cluster.suggestedSurvivorId;
                    return (
                      <tr
                        key={member.id}
                        className={isSurvivor ? 'bg-emerald-50/30' : 'bg-white hover:bg-slate-50'}
                      >
                        <td className="px-5 py-3 font-medium text-slate-900">
                          <div className="flex items-center gap-2">
                            <span>{member.name}</span>
                            {isSurvivor && (
                              <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                                Survivor
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-600">{member.maskedPhone}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {member.roles.length > 0 ? (
                              member.roles.map(r => (
                                <span
                                  key={r}
                                  className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                                >
                                  {r}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {member.status} · {member.source}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900">
                          {member.dealHistoryCount}
                        </td>
                        <td className="px-5 py-3 text-right font-medium text-slate-700">
                          {member.score}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
};
