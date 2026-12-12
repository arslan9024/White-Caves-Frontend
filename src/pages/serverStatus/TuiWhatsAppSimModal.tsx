// src/pages/serverStatus/TuiWhatsAppSimModal.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, QrCode, X } from 'lucide-react';
import { authFetch } from '../../utils/authFetch';
import {
  FLEET_API_ENDPOINTS,
  FLEET_PACING_PROFILES,
  FLEET_SIM_ROLES,
} from './whatsappFleet.constants';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';

interface TuiWhatsAppSimModalProps {
  isOpen: boolean;
  editingAccount: WhatsAppFleetAccount | null;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
  onPairNow: (account: WhatsAppFleetAccount) => void;
}

function validateE164Client(raw: string): { valid: boolean; normalized: string; error?: string } {
  const cleaned = raw.trim().replace(/[\s\-().]/g, '');
  if (!cleaned) return { valid: false, normalized: '', error: 'Phone number is required' };
  const withPlus = cleaned.startsWith('+') ? cleaned : `+${cleaned}`;
  if (!/^\+[1-9]\d{7,14}$/.test(withPlus)) {
    return {
      valid: false,
      normalized: withPlus,
      error: 'Must be valid E.164 (+ followed by 8–15 digits, e.g. +971501234567)',
    };
  }
  return { valid: true, normalized: withPlus };
}

export const TuiWhatsAppSimModal: React.FC<TuiWhatsAppSimModalProps> = React.memo(
  ({ isOpen, editingAccount, onClose, onSaved, onPairNow }) => {
    const [label, setLabel] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [role, setRole] = useState<string>('hunter');
    const [pacingProfile, setPacingProfile] = useState<string>('HUNTER_OUTREACH');
    const [saving, setSaving] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);
    const [savedAccount, setSavedAccount] = useState<WhatsAppFleetAccount | null>(null);

    useEffect(() => {
      if (!isOpen) return;
      setApiError(null);
      setSavedAccount(null);
      if (editingAccount) {
        setLabel(editingAccount.label);
        setPhoneNumber(editingAccount.phone === '—' ? '' : editingAccount.phone);
        setRole(
          FLEET_SIM_ROLES.includes(editingAccount.role as (typeof FLEET_SIM_ROLES)[number])
            ? editingAccount.role
            : 'hunter'
        );
        setPacingProfile(
          editingAccount.role === 'master' ? 'PRIMARY_MASTER_CLOSER' : 'HUNTER_OUTREACH'
        );
      } else {
        setLabel('');
        setPhoneNumber('');
        setRole('hunter');
        setPacingProfile('HUNTER_OUTREACH');
      }
    }, [isOpen, editingAccount]);

    const phoneValidation = useMemo(() => validateE164Client(phoneNumber), [phoneNumber]);
    const isPhoneChanged = Boolean(
      editingAccount &&
      phoneNumber.trim() &&
      phoneValidation.normalized !== editingAccount.phone.trim()
    );

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!phoneValidation.valid) {
        setApiError(phoneValidation.error ?? 'Invalid E.164 phone number');
        return;
      }

      setSaving(true);
      setApiError(null);
      try {
        const url = editingAccount
          ? FLEET_API_ENDPOINTS.updateSim(editingAccount.id)
          : FLEET_API_ENDPOINTS.FLEET_BASE;
        const method = editingAccount ? 'PATCH' : 'POST';

        const res = await authFetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phoneNumber: phoneValidation.normalized,
            label: label.trim() || undefined,
            role,
            pacingProfile,
          }),
        });

        const json = (await res.json()) as {
          success?: boolean;
          error?: string;
          retryAfterSeconds?: number;
        };

        if (!res.ok || !json.success) {
          const retryNote = json.retryAfterSeconds
            ? ` (Retry after ${json.retryAfterSeconds}s)`
            : '';
          setApiError(`${json.error ?? `HTTP ${res.status}`}${retryNote}`);
          return;
        }

        await onSaved();
        setSavedAccount({
          id: editingAccount?.id ?? phoneValidation.normalized,
          label: label.trim() || phoneValidation.normalized,
          phone: phoneValidation.normalized,
          role,
          status: 'OFFLINE',
        });
      } catch (err) {
        setApiError(err instanceof Error ? err.message : 'Failed to save SIM');
      } finally {
        setSaving(false);
      }
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
        <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono font-semibold text-slate-900 dark:text-slate-100">
              {editingAccount ? `Edit SIM — ${editingAccount.label}` : '+ Add SIM Number'}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-500 mb-1">
                Phone Number (E.164)
              </label>
              <input
                type="text"
                value={phoneNumber}
                onChange={e => setPhoneNumber(e.target.value)}
                placeholder="+971501234567"
                className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                required
              />
              {phoneNumber && !phoneValidation.valid && (
                <p className="text-[11px] font-mono text-[#E31E24] mt-1">{phoneValidation.error}</p>
              )}
            </div>

            {isPhoneChanged && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-[11px] font-mono text-amber-700 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Changing this phone number will immediately tear down any active PAIRING or READY
                  session on the old number so the corrected number can be paired cleanly.
                </span>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-mono text-slate-500 mb-1">
                Display Label
              </label>
              <input
                type="text"
                value={label}
                onChange={e => setLabel(e.target.value)}
                placeholder="Hunter SIM 07 — DH2 Discovery"
                className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-mono text-slate-500 mb-1">Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  className="w-full px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                >
                  {FLEET_SIM_ROLES.map(r => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-mono text-slate-500 mb-1">
                  Pacing Profile
                </label>
                <select
                  value={pacingProfile}
                  onChange={e => setPacingProfile(e.target.value)}
                  className="w-full px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
                >
                  {FLEET_PACING_PROFILES.map(p => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {apiError && (
              <div className="rounded-lg border border-[#E31E24]/40 bg-[#E31E24]/10 px-2.5 py-1.5 text-[11px] font-mono text-[#E31E24]">
                {apiError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              {savedAccount && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPairNow(savedAccount);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E31E24] text-white text-xs font-mono hover:bg-[#c8191e]"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Pair Now (QR / Pairing Code)</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-mono"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={saving || !phoneValidation.valid}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-mono hover:bg-emerald-700 disabled:opacity-45"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : editingAccount ? 'Save Changes' : 'Add SIM'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }
);
