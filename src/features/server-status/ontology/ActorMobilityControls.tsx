/**
 * @file src/features/server-status/ontology/ActorMobilityControls.tsx
 * @description Modular rank mobility controls (PROMOTE_ACTOR, DEMOTE_ACTOR, TRANSFER_ACTOR)
 *   filtered by 1-12-9-12-9 target capacity. Invalidates ontologyRelationsCache on success.
 * @governance AEG-042 (< 350 lines), AEG-056 (Zero inline CSS), AEG-003 (No new Contexts)
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowDownCircle,
  ArrowRightLeft,
  ArrowUpCircle,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  DEFAULT_TARGET_SLOTS,
  executeActorMobility,
  filterAvailableTargetSlots,
  type MobilityActionType,
  type RankTier,
  type TargetSlotOption,
} from './actorMobility.fp';

export interface ActorMobilityControlsProps {
  employeeId: string;
  currentRankTier?: RankTier;
  availableSlots?: readonly TargetSlotOption[];
  onMobilitySuccess?: (
    updatedActorId: string,
    newRankTier: RankTier,
    targetObjectId: string
  ) => void;
}

export const ActorMobilityControls: React.FC<ActorMobilityControlsProps> = ({
  employeeId,
  currentRankTier = 'SUPERVISOR',
  availableSlots = DEFAULT_TARGET_SLOTS,
  onMobilitySuccess,
}) => {
  const [selectedAction, setSelectedAction] = useState<MobilityActionType>('PROMOTE_ACTOR');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(
    null
  );

  const validSlots = useMemo(
    () => filterAvailableTargetSlots(availableSlots, selectedAction, currentRankTier),
    [availableSlots, selectedAction, currentRankTier]
  );

  const [selectedTargetId, setSelectedTargetId] = useState<string>('');
  const effectiveTargetId = validSlots.some(s => s.id === selectedTargetId)
    ? selectedTargetId
    : (validSlots[0]?.id ?? '');

  const handleExecute = async (action: MobilityActionType) => {
    const slotsForAction = filterAvailableTargetSlots(availableSlots, action, currentRankTier);
    const targetId =
      action === selectedAction && effectiveTargetId
        ? effectiveTargetId
        : (slotsForAction[0]?.id ?? '');

    if (!targetId) {
      setFeedback({ kind: 'error', message: `No available 1-12-9-12-9 capacity for ${action}` });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await executeActorMobility({
        employeeId,
        action,
        targetObjectId: targetId,
      });

      if (!res.ok || !res.actor) {
        setFeedback({ kind: 'error', message: res.error ?? 'Mobility transition failed' });
        return;
      }

      setFeedback({
        kind: 'success',
        message: `${action}: ${res.actor.rankTier} @ ${res.actor.stationedAtObjectId}`,
      });
      onMobilitySuccess?.(res.actor.employeeId, res.actor.rankTier, res.actor.stationedAtObjectId);
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Network error during mobility transition',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Actor Rank Mobility Controls"
      className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          Rank Mobility ({currentRankTier})
        </span>
      </div>

      <div className="mb-2 grid grid-cols-3 gap-1.5">
        <button
          type="button"
          disabled={
            submitting ||
            filterAvailableTargetSlots(availableSlots, 'PROMOTE_ACTOR', currentRankTier).length ===
              0
          }
          onClick={() => {
            setSelectedAction('PROMOTE_ACTOR');
            void handleExecute('PROMOTE_ACTOR');
          }}
          className="inline-flex items-center justify-center gap-1 rounded bg-emerald-600 px-2 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowUpCircle className="h-3.5 w-3.5" />
          Promote
        </button>

        <button
          type="button"
          disabled={
            submitting ||
            filterAvailableTargetSlots(availableSlots, 'DEMOTE_ACTOR', currentRankTier).length === 0
          }
          onClick={() => {
            setSelectedAction('DEMOTE_ACTOR');
            void handleExecute('DEMOTE_ACTOR');
          }}
          className="inline-flex items-center justify-center gap-1 rounded bg-amber-600 px-2 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowDownCircle className="h-3.5 w-3.5" />
          Demote
        </button>

        <button
          type="button"
          disabled={
            submitting ||
            filterAvailableTargetSlots(availableSlots, 'TRANSFER_ACTOR', currentRankTier).length ===
              0
          }
          onClick={() => {
            setSelectedAction('TRANSFER_ACTOR');
            void handleExecute('TRANSFER_ACTOR');
          }}
          className="inline-flex items-center justify-center gap-1 rounded bg-blue-600 px-2 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowRightLeft className="h-3.5 w-3.5" />
          Transfer
        </button>
      </div>

      {validSlots.length > 0 && (
        <select
          aria-label="Target Mobility Slot"
          value={effectiveTargetId}
          onChange={e => setSelectedTargetId(e.target.value)}
          className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          {validSlots.map(slot => (
            <option key={slot.id} value={slot.id}>
              {slot.label} ({slot.occupancy}/{slot.capacity})
            </option>
          ))}
        </select>
      )}

      {feedback && (
        <div
          role="status"
          className={`mt-2 flex items-center gap-1.5 rounded px-2 py-1.5 text-[11px] ${
            feedback.kind === 'success'
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
          }`}
        >
          {feedback.kind === 'success' ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="truncate">{feedback.message}</span>
        </div>
      )}
    </section>
  );
};
