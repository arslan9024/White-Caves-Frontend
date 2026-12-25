import React, { FC, useEffect, useState } from 'react';
import { Shield, ShieldAlert, Lock, Unlock } from 'lucide-react';
import { formatRemainingTtl, type PrivacyScope } from '../mdPrivacyOverride.fp';

export interface MdPrivacyToggleBannerProps {
  readonly masked: boolean;
  readonly expiresAt: number | null;
  readonly scope: PrivacyScope;
  readonly onRequestUnmask: (reason: string, scope: PrivacyScope) => Promise<void> | void;
  readonly onRelock: () => void;
}

export const MdPrivacyToggleBanner: FC<MdPrivacyToggleBannerProps> = ({
  masked,
  expiresAt,
  scope,
  onRequestUnmask,
  onRelock,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(() => formatRemainingTtl(expiresAt));

  useEffect(() => {
    if (masked || !expiresAt) return;
    setCountdown(formatRemainingTtl(expiresAt));
    const timer = setInterval(() => {
      setCountdown(formatRemainingTtl(expiresAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [masked, expiresAt]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 5) return;
    setSubmitting(true);
    try {
      await onRequestUnmask(reason.trim(), scope);
      setReason('');
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div
        className={`flex items-center justify-between rounded-lg border px-4 py-2 text-xs font-medium ${
          masked
            ? 'border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
            : 'border-red-500/40 bg-red-50 text-red-900 dark:bg-red-950/30 dark:text-red-200'
        }`}
      >
        <div className="flex items-center gap-2">
          {masked ? (
            <Shield className="h-4 w-4 text-slate-600 dark:text-slate-400" />
          ) : (
            <ShieldAlert className="h-4 w-4 text-[#E31E24]" />
          )}
          <span>
            {masked
              ? 'MASKED (AEG-043-P) — Unit, Plot, DEWA & Owner Contacts Protected'
              : `UNMASKED (MD AUDIT ACTIVE · ${scope}) — Expires in ${countdown}`}
          </span>
        </div>

        {masked ? (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0F172A] px-3 py-1 text-white hover:bg-slate-800 dark:bg-[#E31E24] dark:hover:bg-red-600"
          >
            <Unlock className="h-3.5 w-3.5" />
            <span>Request MD Override</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onRelock}
            className="inline-flex items-center gap-1.5 rounded-md border border-red-400 px-3 py-1 text-red-700 hover:bg-red-100 dark:text-red-200 dark:hover:bg-red-900/40"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Re-lock AEG-043-P</span>
          </button>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              AEG-043-P MD Privacy Override ({scope})
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              This action is logged to the immutable PrivacyOverrideAuditLog (15m TTL).
            </p>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Enter audit reason (min 5 characters)..."
              rows={3}
              className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || reason.trim().length < 5}
                className="rounded-md bg-[#E31E24] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                {submitting ? 'Authorizing...' : 'Confirm & Unmask'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
