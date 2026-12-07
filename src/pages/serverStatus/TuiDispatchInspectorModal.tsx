// src/pages/serverStatus/TuiDispatchInspectorModal.tsx
import React, { useEffect, useState } from 'react';

export interface InspectedLead {
  ownerName?: string;
  phone?: string;
  email?: string;
  cluster?: string;
  leadType?: string;
  senderSimPhone?: string | null;
  scheduledAt?: string | null;
  sentAt?: string | null;
  status: string;
  lastError?: string | null;
}

interface TuiDispatchInspectorModalProps {
  lead: InspectedLead | null;
  nextQueueContactLabel: string;
  onClose: () => void;
}

export const TuiDispatchInspectorModal: React.FC<TuiDispatchInspectorModalProps> = React.memo(
  ({ lead, nextQueueContactLabel, onClose }) => {
    const [typedLength, setTypedLength] = useState(0);

    const inspectedMessage = lead
      ? `Hi, hope you're doing well. Is your property in ${
          lead.cluster || 'DAMAC Hills 2'
        } currently available for rent or sale?`
      : '';

    useEffect(() => {
      if (!lead) {
        setTypedLength(0);
        return;
      }
      if (lead.status === 'SUCCESS') {
        setTypedLength(inspectedMessage.length);
        return;
      }
      setTypedLength(0);
      const timer = window.setInterval(() => {
        setTypedLength(prev => {
          if (prev >= inspectedMessage.length) {
            window.clearInterval(timer);
            return prev;
          }
          return prev + 1;
        });
      }, 45);
      return () => window.clearInterval(timer);
    }, [lead, inspectedMessage]);

    if (!lead) return null;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xl font-mono text-xs"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="font-semibold">DISPATCH INSPECTOR — {lead.status}</span>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              ✕
            </button>
          </div>
          <div className="space-y-1.5 text-[11px]">
            <div>
              <span className="text-slate-500">Owner:</span>{' '}
              <strong>{lead.ownerName || 'Property Owner'}</strong> ({lead.phone || '—'})
            </div>
            <div>
              <span className="text-slate-500">Sender SIM:</span>{' '}
              <strong>{lead.senderSimPhone || '—'}</strong>
            </div>
            <div>
              <span className="text-slate-500">
                {lead.sentAt ? 'Sent Time:' : 'Dispatch Status:'}
              </span>{' '}
              <strong>
                {lead.sentAt
                  ? `Sent at ${new Date(lead.sentAt).toLocaleTimeString()}`
                  : lead.scheduledAt
                    ? `Dispatched / ETA ${new Date(lead.scheduledAt).toLocaleTimeString()}`
                    : nextQueueContactLabel}
              </strong>
            </div>
            <div>
              <span className="text-slate-500">Blocker / Error:</span>{' '}
              <span
                className={
                  lead.lastError
                    ? 'text-[#E31E24] font-semibold'
                    : 'text-emerald-600 dark:text-emerald-400'
                }
              >
                {lead.lastError || 'None — active dispatch'}
              </span>
            </div>
            <div className="pt-1">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span>Prepared Message:</span>
                <span className="text-[10px] text-amber-600 dark:text-amber-400">
                  {lead.status === 'SUCCESS'
                    ? '✓ Sent'
                    : typedLength < inspectedMessage.length
                      ? 'Typing...'
                      : 'Sending via Hunter SIM...'}
                </span>
              </div>
              <div className="rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 text-slate-700 dark:text-slate-300 italic min-h-[48px]">
                &ldquo;{inspectedMessage.slice(0, typedLength)}
                {typedLength < inspectedMessage.length && (
                  <span className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-amber-500 animate-pulse" />
                )}
                {typedLength >= inspectedMessage.length && <>&rdquo;</>}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
