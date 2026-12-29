// src/components/WhatsApp/pairing/SimCrudInlineForm.tsx (< 150 lines | AEG-042)
import React, { useState } from 'react';
import { Plus, CheckCircle2, AlertCircle } from 'lucide-react';
import { WHATSAPP_FLEET_API_ROUTES } from '../../../features/whatsapp/whatsappFleetApi.constants';
import {
  formatPhoneInputE164,
  SIM_TIER_OPTIONS,
  validateSimCrudInput,
  type SimTierOption,
} from './simCrud.fp';

export interface SimCrudInlineFormProps {
  readonly onCreated?: (phoneDigits: string, phoneNumber: string, tier: SimTierOption) => void;
}

export const SimCrudInlineForm: React.FC<SimCrudInlineFormProps> = ({ onCreated }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('+971');
  const [tier, setTier] = useState<SimTierOption>('HUNTER');
  const [displayName, setDisplayName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    const validation = validateSimCrudInput({ phoneNumber, tier, displayName });
    if (!validation.ok || !validation.normalizedE164) {
      setError(validation.error ?? 'Invalid phone number');
      return;
    }

    setSubmitting(true);
    try {
      const targetPhoneDigits = validation.normalizedE164.replace(/\D/g, '');
      const res = await fetch(WHATSAPP_FLEET_API_ROUTES.fleetPair(targetPhoneDigits), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: validation.normalizedE164,
          tier,
          displayName: displayName.trim() || undefined,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        phoneDigits?: string;
        error?: string;
      };
      if (!res.ok || !json.success) {
        setError(json.error ?? `Failed to add SIM (${res.status})`);
        return;
      }
      setSuccessMsg(`Added ${validation.normalizedE164} (${tier})`);
      onCreated?.(json.phoneDigits ?? targetPhoneDigits, validation.normalizedE164, tier);
      setIsOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error adding SIM');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
      >
        <Plus className="h-3.5 w-3.5 text-red-500" />
        Add / Configure SIM
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-800">Add / Configure Fleet SIM</span>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="text-xs text-slate-500 hover:text-slate-800"
        >
          Cancel
        </button>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <input
          type="tel"
          value={phoneNumber}
          onChange={e => setPhoneNumber(formatPhoneInputE164(e.target.value))}
          placeholder="+971505760056"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-red-500 focus:outline-none"
          required
        />
        <select
          value={tier}
          onChange={e => setTier(e.target.value as SimTierOption)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-red-500 focus:outline-none"
        >
          {SIM_TIER_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={displayName}
          onChange={e => setDisplayName(e.target.value)}
          placeholder="Label (optional)"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-red-500 focus:outline-none"
        />
      </div>
      {error && (
        <div className="flex items-center gap-1.5 text-xs text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-1.5 text-xs text-emerald-600">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-50"
        >
          {submitting ? 'Saving...' : 'Save & Pair SIM'}
        </button>
      </div>
    </form>
  );
};
