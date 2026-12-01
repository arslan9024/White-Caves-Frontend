import React from 'react';
import { AlertTriangle, ShieldCheck, FileText } from 'lucide-react';

export function DldCoordinateModal({
  open,
  dealNumber,
  coordinates,
  onClose,
}: {
  open: boolean;
  dealNumber: string;
  coordinates: Array<{ field: string; x: number; y: number }>;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-label="DLD PDF Coordinate Verification"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
    >
      <div className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl">
        <div className="flex items-center gap-2 text-slate-900">
          <FileText className="h-5 w-5 text-red-600" />
          <h3 className="text-base font-bold">DLD / RERA Coordinate Stamp — {dealNumber}</h3>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Official DLD/RERA PDF graphics are preserved untouched; only verified stamp coordinates
          are overlaid.
        </p>
        <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
          {coordinates.map(c => (
            <li key={c.field} className="flex justify-between rounded bg-slate-50 px-3 py-1.5">
              <span className="font-medium">{c.field}</span>
              <span>
                x:{c.x}, y:{c.y}
              </span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
        >
          Close
        </button>
      </div>
    </div>
  );
}

export function PiiAuditTimeline({
  events,
}: {
  events: Array<{ id: string; actor: string; field: string; timestampIso: string }>;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <ShieldCheck className="h-4 w-4 text-red-600" />
        Immutable PII-Access Audit Timeline
      </div>
      <ul className="mt-3 space-y-2 text-xs text-slate-600">
        {events.map(ev => (
          <li key={ev.id} className="flex justify-between border-b border-slate-100 pb-1.5">
            <span>
              <strong>{ev.actor}</strong> accessed <code>{ev.field}</code>
            </span>
            <span>{ev.timestampIso}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OfflineConflictBanner({
  conflictCount,
  onResolve,
}: {
  conflictCount: number;
  onResolve: () => void;
}) {
  if (conflictCount <= 0) return null;
  return (
    <div
      role="alert"
      className="flex items-center justify-between rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"
    >
      <span className="flex items-center gap-2 font-medium">
        <AlertTriangle className="h-4 w-4 text-amber-600" />
        {conflictCount} offline IndexedDB sync conflict(s) detected.
      </span>
      <button
        type="button"
        onClick={onResolve}
        className="rounded bg-amber-600 px-3 py-1 font-semibold text-white hover:bg-amber-700"
      >
        Resolve Conflicts
      </button>
    </div>
  );
}
