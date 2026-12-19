// src/pages/serverStatus/whatsappFleet/FleetRolesPresetPanel.tsx (< 350 lines | AEG-042, AEG-043-P)
import React, { useState } from 'react';
import { Layers, Lock, Plus, Trash2 } from 'lucide-react';
import {
  FLEET_ROLES_UI_LABELS,
  FLEET_ROLE_TIER_LABELS,
  FLEET_ROLE_TIER_OPTIONS,
  NINA_CAMPAIGN_FEATURES,
  NINA_FEATURE_META,
} from './fleetRoles.constants';
import {
  buildDefaultFeaturesForTier,
  isPresetFeatureDisabled,
  resolveTierBadgeClass,
  sanitizePresetFeaturesForTier,
} from './fleetRoles.fp';
import type {
  CreateFleetRolePresetPayload,
  EditableRoleTier,
  NinaCampaignFeature,
  NinaFeaturePermissions,
  WhatsAppFleetRolePresetDTO,
} from './fleetRoles.types';

interface FleetRolesPresetPanelProps {
  readonly presets: readonly WhatsAppFleetRolePresetDTO[];
  readonly mutating: boolean;
  readonly onCreatePreset: (payload: CreateFleetRolePresetPayload) => Promise<boolean>;
  readonly onDeletePreset: (presetId: string) => Promise<boolean>;
}

export const FleetRolesPresetPanel: React.FC<FleetRolesPresetPanelProps> = ({
  presets,
  mutating,
  onCreatePreset,
  onDeletePreset,
}) => {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [roleTier, setRoleTier] = useState<EditableRoleTier>('SERVANT');
  const [features, setFeatures] = useState<NinaFeaturePermissions>(() =>
    buildDefaultFeaturesForTier('SERVANT')
  );

  const handleTierChange = (nextTier: EditableRoleTier) => {
    setRoleTier(nextTier);
    setFeatures(buildDefaultFeaturesForTier(nextTier));
  };

  const handleToggleDraftFeature = (feature: NinaCampaignFeature) => {
    const check = isPresetFeatureDisabled(roleTier, feature);
    if (check.disabled) return;
    setFeatures(prev =>
      sanitizePresetFeaturesForTier(roleTier, { ...prev, [feature]: !prev[feature] })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const sanitized = sanitizePresetFeaturesForTier(roleTier, features);
    const ok = await onCreatePreset({
      name: trimmedName,
      description: description.trim() || undefined,
      roleTier,
      features: sanitized,
    });
    if (ok) {
      setName('');
      setDescription('');
      setRoleTier('SERVANT');
      setFeatures(buildDefaultFeaturesForTier('SERVANT'));
      setShowCreate(false);
    }
  };

  return (
    <section
      data-testid="fleet-roles-preset-panel"
      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-cyan-400" />
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            {FLEET_ROLES_UI_LABELS.PRESETS_HEADER}
          </h3>
          <span className="rounded bg-slate-100 dark:bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-400">
            {presets.length}
          </span>
        </div>
        <button
          type="button"
          data-testid="create-preset-toggle-btn"
          disabled={mutating}
          onClick={() => setShowCreate(v => !v)}
          className="inline-flex items-center gap-1.5 rounded border border-cyan-700 bg-cyan-950/60 px-3 py-1 font-mono text-xs text-cyan-200 hover:bg-cyan-900/60 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          {showCreate
            ? FLEET_ROLES_UI_LABELS.CANCEL_PRESET_BTN
            : FLEET_ROLES_UI_LABELS.CREATE_PRESET_BTN}
        </button>
      </div>

      {showCreate && (
        <form
          data-testid="create-preset-form"
          onSubmit={handleSubmit}
          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3 space-y-3"
        >
          <div className="grid gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Preset name (e.g. Dubai Leasing Servant)"
              aria-label="Preset name"
              className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Description (optional)"
              aria-label="Preset description"
              className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100"
            />
            <select
              value={roleTier}
              onChange={e => handleTierChange(e.target.value as EditableRoleTier)}
              aria-label="Preset role tier"
              className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100"
            >
              {FLEET_ROLE_TIER_OPTIONS.map(tier => (
                <option key={tier} value={tier}>
                  {FLEET_ROLE_TIER_LABELS[tier]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {NINA_CAMPAIGN_FEATURES.map(feature => {
              const meta = NINA_FEATURE_META[feature];
              const check = isPresetFeatureDisabled(roleTier, feature);
              const enabled = Boolean(features[feature]);
              return (
                <button
                  key={feature}
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={`Preset ${meta.label}`}
                  disabled={mutating || check.disabled}
                  title={check.reason ?? meta.description}
                  onClick={() => handleToggleDraftFeature(feature)}
                  className={`flex items-center justify-between rounded border px-2.5 py-1.5 text-left font-mono text-[11px] transition ${
                    enabled
                      ? 'border-emerald-700/70 bg-emerald-950/40 text-emerald-200'
                      : 'border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400'
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  <span className="truncate pr-2">{meta.shortLabel}</span>
                  <span className="shrink-0 font-bold">{enabled ? 'ON' : 'OFF'}</span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={mutating || !name.trim()}
              className="rounded bg-emerald-600 px-3 py-1.5 font-mono text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {FLEET_ROLES_UI_LABELS.SAVE_PRESET_BTN}
            </button>
          </div>
        </form>
      )}

      {presets.length === 0 ? (
        <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
          {FLEET_ROLES_UI_LABELS.NO_PRESETS_MESSAGE}
        </p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {presets.map(preset => (
            <div
              key={preset.id}
              data-testid={`preset-card-${preset.id}`}
              className="flex flex-col justify-between rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-2.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {preset.name}
                  </span>
                  {preset.isSystem ? (
                    <span className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                      <Lock className="h-2.5 w-2.5" />
                      SYSTEM
                    </span>
                  ) : (
                    <button
                      type="button"
                      data-testid={`delete-preset-${preset.id}`}
                      aria-label={`Delete preset ${preset.name}`}
                      disabled={mutating}
                      onClick={() => void onDeletePreset(preset.id)}
                      className="rounded p-1 text-slate-400 hover:bg-red-950/60 hover:text-red-300 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                {preset.description && (
                  <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {preset.description}
                  </p>
                )}
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span
                  className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${resolveTierBadgeClass(preset.roleTier)}`}
                >
                  {preset.roleTier}
                </span>
                <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  {NINA_CAMPAIGN_FEATURES.filter(f => preset.features[f]).length}/8 ON
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
