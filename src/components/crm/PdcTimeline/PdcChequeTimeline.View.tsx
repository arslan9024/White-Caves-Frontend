import React from 'react';
import { CalendarCheck, Download } from 'lucide-react';
import { getPdcBadgeColor, type PdcChequeItem } from './PdcChequeTimeline.logic';

export interface PdcChequeTimelineViewProps {
  cheques: PdcChequeItem[];
  onDownloadReceipt?: (chequeId: string) => void;
}

export const PdcChequeTimelineView: React.FC<PdcChequeTimelineViewProps> = ({
  cheques,
  onDownloadReceipt,
}) => (
  <section className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
    <header className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2">
      <CalendarCheck className="w-5 h-5 text-[var(--wc-red)]" />
      <h2 className="text-base font-bold text-[var(--text-primary)]">PDC Cheque Timeline</h2>
    </header>
    <div className="space-y-2">
      {cheques.map(c => (
        <div
          key={c.id}
          className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between text-xs"
        >
          <div>
            <div className="font-semibold text-[var(--text-primary)]">
              Cheque #{c.chequeNo} · AED {c.amountAed.toLocaleString('en-AE')}
            </div>
            <div className="text-[var(--text-muted)]">Due: {c.dueDate}</div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded font-semibold ${getPdcBadgeColor(c.status)}`}>
              {c.status}
            </span>
            <button
              type="button"
              onClick={() => onDownloadReceipt?.(c.id)}
              aria-label={`Download receipt ${c.chequeNo}`}
              className="p-1.5 rounded hover:bg-[var(--bg-elevated)]"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default PdcChequeTimelineView;
