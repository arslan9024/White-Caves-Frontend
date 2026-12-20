/**
 * @file src/features/server-status/ontology/ActorMobilityHistorySection.tsx
 * @description Displays masked (AEG-043-P) mobility audit trail for a focused Actor node
 *   inside OntologyRelationsDrawer.
 * @governance AEG-042 (< 350 lines), AEG-043-P (Privacy), AEG-047 (Strict TypeScript)
 */

import React, { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import {
  fetchActorMobilityHistory,
  formatMobilityAuditEntry,
  type MaskedMobilityAuditItem,
} from './actorMobilityAudit.fp';

export interface ActorMobilityHistorySectionProps {
  readonly actorId: string;
  readonly refreshToken?: number;
}

export const ActorMobilityHistorySection: React.FC<ActorMobilityHistorySectionProps> = ({
  actorId,
  refreshToken = 0,
}) => {
  const [entries, setEntries] = useState<readonly MaskedMobilityAuditItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchActorMobilityHistory(actorId)
      .then(items => {
        if (active) setEntries(items);
      })
      .catch((err: unknown) => {
        console.warn('[ActorMobilityHistorySection] Failed to load mobility history:', err);
        if (active) setEntries([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [actorId, refreshToken]);

  return (
    <section
      aria-label="Mobility Audit Trail"
      data-testid="actor-mobility-history"
      className="rounded-md border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
          <History className="h-3.5 w-3.5 text-slate-500" />
          <span>Mobility Audit Trail</span>
        </div>
        <span className="text-[10px] text-slate-400">AEG-043-P</span>
      </div>

      {loading ? (
        <div className="text-[11px] text-slate-400">Loading audit history...</div>
      ) : entries.length === 0 ? (
        <div className="text-[11px] text-slate-400">No recent mobility transitions recorded.</div>
      ) : (
        <ul className="space-y-1.5">
          {entries.slice(0, 5).map(entry => {
            const row = formatMobilityAuditEntry(entry);
            return (
              <li
                key={row.id}
                className="rounded border border-slate-200 bg-white px-2 py-1.5 text-[11px] dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {row.actionLabel}: {row.transitionSummary}
                  </span>
                  <span className="text-[10px] text-slate-400">{row.formattedTime}</span>
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500">
                  {row.stationSummary} · By {row.performedByLabel}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
