// src/components/finance/DealToCashFinanceCard.tsx (< 220 lines | AEG-042 & AEG-056)
import React from 'react';
import { Download, FileSpreadsheet, Receipt, Wallet } from 'lucide-react';
import {
  formatFilsToAed,
  getWpsReadinessLabel,
  getZohoReceiptStatusPill,
  type FinanceCycleUiSnapshot,
} from '../../features/finance/financeCycleUi.fp';

export interface DealToCashFinanceCardProps {
  readonly dealId: string;
  readonly snapshot: FinanceCycleUiSnapshot;
  readonly onIssueZohoInvoice: () => void;
  readonly onRecordZohoReceipt: () => void;
  readonly onDownloadWpsSif: () => void;
  readonly onExportFtaVat201: () => void;
}

export const DealToCashFinanceCard: React.FC<DealToCashFinanceCardProps> = ({
  dealId,
  snapshot,
  onIssueZohoInvoice,
  onRecordZohoReceipt,
  onDownloadWpsSif,
  onExportFtaVat201,
}) => {
  const pill = getZohoReceiptStatusPill(snapshot.zohoInvoiceIssued, snapshot.zohoReceiptCleared);
  const wpsLabel = getWpsReadinessLabel(snapshot);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
          <Wallet className="h-4 w-4 text-red-500" />
          <span>Deal-to-Cash &amp; WPS Payroll · {dealId}</span>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {pill.label}
        </span>
      </div>

      <div className="mb-3 grid grid-cols-3 gap-2 rounded-md bg-slate-50 p-2.5 dark:bg-slate-800/60">
        <div>
          <div className="text-slate-500 dark:text-slate-400">Gross Commission</div>
          <div className="font-semibold text-slate-900 dark:text-white">
            {formatFilsToAed(snapshot.grossCommissionFils)}
          </div>
        </div>
        <div>
          <div className="text-slate-500 dark:text-slate-400">5% UAE VAT</div>
          <div className="font-semibold text-slate-900 dark:text-white">
            {formatFilsToAed(snapshot.vatFils)}
          </div>
        </div>
        <div>
          <div className="text-slate-500 dark:text-slate-400">Agent Payout</div>
          <div className="font-semibold text-emerald-600 dark:text-emerald-400">
            {formatFilsToAed(snapshot.agentPayoutFils)}
          </div>
        </div>
      </div>

      <p className="mb-3 text-slate-500 dark:text-slate-400">{wpsLabel}</p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onIssueZohoInvoice}
          disabled={snapshot.zohoInvoiceIssued}
          className="inline-flex items-center gap-1 rounded bg-slate-900 px-2.5 py-1.5 font-medium text-white hover:bg-slate-800 disabled:opacity-40 dark:bg-slate-700"
        >
          <Receipt className="h-3.5 w-3.5" />
          Issue Zoho 5% VAT Invoice
        </button>

        <button
          type="button"
          onClick={onRecordZohoReceipt}
          disabled={!snapshot.zohoInvoiceIssued || snapshot.zohoReceiptCleared}
          className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1.5 font-medium text-white hover:bg-emerald-700 disabled:opacity-40"
        >
          <Receipt className="h-3.5 w-3.5" />
          Record Client Payment Receipt
        </button>

        <button
          type="button"
          onClick={onDownloadWpsSif}
          disabled={!snapshot.zohoReceiptCleared}
          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
        >
          <Download className="h-3.5 w-3.5" />
          Download Al Ansari WPS .SIF
        </button>

        <button
          type="button"
          onClick={onExportFtaVat201}
          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Export FTA VAT-201 Summary
        </button>
      </div>
    </section>
  );
};
