// src/pages/serverStatus/whatsappFleet/FleetSimRoleMatrixRow.tsx (< 350 lines | AEG-042, AEG-043-P)
import React from 'react';
import { Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  FLEET_APPROVAL_STATUS_LABELS,
  FLEET_APPROVAL_STATUS_OPTIONS,
  FLEET_LOCK_REASON_LABELS,
  FLEET_ROLES_UI_LABELS,
  FLEET_ROLE_TIER_LABELS,
  FLEET_ROLE_TIER_OPTIONS,
  NINA_CAMPAIGN_FEATURES,
  NINA_FEATURE_META,
} from './fleetRoles.constants';
import {
  getSimLockSummary,
  isFeatureSwitchDisabled,
  isSovereignMasterSim,
  isUnderReviewSim,
  resolveApprovalBadgeClass,
  resolveSafeMaskedPhone,
  resolveTierBadgeClass,
} from './fleetRoles.fp';
import type {
  EditableRoleTier,
  FleetRolePatchPayload,
  FleetSimApprovalStatus,
  FleetSimRoleDTO,
  NinaCampaignFeature,
  WhatsAppFleetRolePresetDTO,
} from './fleetRoles.types';

interface FleetSimRoleMatrixRowProps {
  readonly sim: FleetSimRoleDTO;
  readonly slotIndex: number;
  readonly presets: readonly WhatsAppFleetRolePresetDTO[];
  readonly mutating: boolean;
  readonly onUpdateRole: (phoneDigits: string, patch: FleetRolePatchPayload) => Promise<boolean>;
  readonly onToggleFeature: (
    sim: FleetSimRoleDTO,
    feature: NinaCampaignFeature
  ) => Promise<boolean>;
  readonly onApplyPreset: (phoneDigits: string, presetId: string) => Promise<boolean>;
}

export const FleetSimRoleMatrixRow: React.FC<FleetSimRoleMatrixRowProps> = ({
  sim,
  slotIndex,
  presets,
  mutating,
  onUpdateRole,
  onToggleFeature,
  onApplyPreset,
}) => {
  const lockSummary = getSimLockSummary(sim);
  const isMaster = isSovereignMasterSim(sim);
  const isUnderReview = isUnderReviewSim(sim);
  const controlsLocked = mutating || lockSummary.locked;
  const maskedPhone = resolveSafeMaskedPhone(sim);
  const slotLabel = slotIndex >= 0 ? `Slot #${slotIndex}` : 'Unindexed';

  return (
    <div
      data-testid={`fleet-role-row-${sim.phoneDigits}`}
      className={`rounded-lg border p-4 space-y-3 ${
        isMaster
          ? 'border-red-700/70 bg-white dark:bg-slate-950'
          : isUnderReview
            ? 'border-rose-700/70 bg-rose-950/10 dark:bg-slate-950'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {isMaster ? (
              <ShieldCheck className="h-4 w-4 text-red-400" />
            ) : isUnderReview ? (
              <ShieldAlert className="h-4 w-4 text-rose-400" />
            ) : null}
            <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
              {sim.displayName}
            </span>
            <span className="rounded bg-slate-100 dark:bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
              {slotLabel}
            </span>
            <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
              {maskedPhone}
            </span>
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${resolveTierBadgeClass(sim.roleTier)}`}
            >
              {FLEET_ROLE_TIER_LABELS[sim.roleTier]}
            </span>
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${resolveApprovalBadgeClass(sim.approvalStatus)}`}
            >
              {FLEET_APPROVAL_STATUS_LABELS[sim.approvalStatus]}
            </span>
          </div>

          {lockSummary.locked && lockSummary.reasonLabel && (
            <div
              data-testid={`sim-lock-badge-${sim.phoneDigits}`}
              className="inline-flex items-center gap-1.5 rounded border border-amber-700/60 bg-amber-950/40 px-2 py-0.5 font-mono text-[11px] text-amber-200"
            >
              <Lock className="h-3 w-3 shrink-0" />
              <span>{lockSummary.reasonLabel}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            data-testid={`sim-approval-select-${sim.phoneDigits}`}
            aria-label={`Approval status for ${maskedPhone}`}
            value={sim.approvalStatus}
            disabled={controlsLocked}
            onChange={e =>
              void onUpdateRole(sim.phoneDigits, {
                approvalStatus: e.target.value as Exclude<FleetSimApprovalStatus, 'UNDER_REVIEW'>,
              })
            }
            className="rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-900 dark:text-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUnderReview && (
              <option value="UNDER_REVIEW">{FLEET_APPROVAL_STATUS_LABELS.UNDER_REVIEW}</option>
            )}
            {FLEET_APPROVAL_STATUS_OPTIONS.map(status => (
              <option key={status} value={status}>
                {FLEET_APPROVAL_STATUS_LABELS[status]}
              </option>
            ))}
          </select>

          <select
            data-testid={`sim-tier-select-${sim.phoneDigits}`}
            aria-label={`Role tier for ${maskedPhone}`}
            value={sim.roleTier}
            disabled={controlsLocked}
            onChange={e =>
              void onUpdateRole(sim.phoneDigits, {
                roleTier: e.target.value as EditableRoleTier,
              })
            }
            className="rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-900 dark:text-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isMaster && (
              <option value="SOVEREIGN_MASTER">{FLEET_ROLE_TIER_LABELS.SOVEREIGN_MASTER}</option>
            )}
            {FLEET_ROLE_TIER_OPTIONS.map(tier => (
              <option key={tier} value={tier}>
                {FLEET_ROLE_TIER_LABELS[tier]}
              </option>
            ))}
          </select>

          <select
            data-testid={`sim-preset-select-${sim.phoneDigits}`}
            aria-label={`Apply preset to ${maskedPhone}`}
            value=""
            disabled={controlsLocked || presets.length === 0}
            onChange={e => {
              const presetId = e.target.value;
              if (presetId) void onApplyPreset(sim.phoneDigits, presetId);
            }}
            className="rounded border border-cyan-700/70 bg-cyan-950/30 px-2.5 py-1 font-mono text-xs text-cyan-900 dark:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">{FLEET_ROLES_UI_LABELS.APPLY_PRESET_PLACEHOLDER}</option>
            {presets.map(preset => (
              <option key={preset.id} value={preset.id}>
                {preset.name} ({preset.roleTier})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {NINA_CAMPAIGN_FEATURES.map(feature => {
          const meta = NINA_FEATURE_META[feature];
          const switchState = isFeatureSwitchDisabled(sim, feature);
          const checked = Boolean(sim.features[feature]);
          const isServantUnmask =
            !switchState.disabled &&
            sim.roleTier === 'SERVANT' &&
            feature === 'OWNER_CONTACT_UNMASK';

          return (
            <button
              key={feature}
              type="button"
              role="switch"
              data-testid={`feature-switch-${sim.phoneDigits}-${feature}`}
              aria-checked={checked}
              aria-label={`${maskedPhone} ${meta.label}`}
              disabled={mutating || switchState.disabled}
              title={switchState.reason ?? meta.description}
              onClick={() => void onToggleFeature(sim, feature)}
              className={`flex flex-col justify-between rounded-md border p-2.5 text-left transition ${
                checked
                  ? 'border-emerald-700/70 bg-emerald-950/35 text-emerald-100'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300'
              } disabled:cursor-not-allowed disabled:opacity-55`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold">{meta.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    checked
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-400'
                  }`}
                >
                  {checked ? 'ON' : 'OFF'}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                {switchState.disabled && switchState.reason ? (
                  <>
                    <Lock className="h-2.5 w-2.5 shrink-0 text-amber-400" />
                    <span className="truncate text-amber-600 dark:text-amber-300">
                      {switchState.reason}
                    </span>
                  </>
                ) : isServantUnmask ? (
                  <span className="text-cyan-600 dark:text-cyan-300">
                    {FLEET_LOCK_REASON_LABELS.SERVANT_EXPLICIT_TOGGLE}
                  </span>
                ) : (
                  <span className="truncate">{meta.shortLabel}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
