import React from 'react';
import { Receipt, RefreshCw } from 'lucide-react';

export interface FtaCommissionReceiptCardProps {
  invoiceNumber: string;
  companyTrnNumber: string;
  receiptId?: string | null;
  grossCommissionAed: number;
  vatAmountAed: number;
  netTotalPayableAed: number;
  paymentMethod?: string | null;
  zohoBooksSyncStatus?: string | null;
  onSyncZoho?: () => void;
}

export const FtaCommissionReceiptCard: React.FC<FtaCommissionReceiptCardProps> = ({
  invoiceNumber,
  companyTrnNumber,
  receiptId,
  grossCommissionAed,
  vatAmountAed,
  netTotalPayableAed,
  paymentMethod,
  zohoBooksSyncStatus = 'PENDING',
  onSyncZoho,
}) => {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Stage 8 — FTA Tax Invoice &amp; Commission Receipt
          </h3>
          <p className="text-xs text-slate-500">
            Invoice: {invoiceNumber} · TRN: {companyTrnNumber}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          <Receipt className="h-3.5 w-3.5" />
          {receiptId || 'Receipt Pending'}
        </span>
      </div>

      <dl className="mb-4 grid grid-cols-3 gap-3 rounded-lg bg-slate-50 p-3 text-sm">
        <div>
          <dt className="text-xs text-slate-500">Commission</dt>
          <dd className="font-semibold text-slate-900">
            AED {grossCommissionAed.toLocaleString('en-AE')}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">UAE VAT (5%)</dt>
          <dd className="font-semibold text-slate-900">
            AED {vatAmountAed.toLocaleString('en-AE')}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Total Payable</dt>
          <dd className="font-semibold text-red-600">
            AED {netTotalPayableAed.toLocaleString('en-AE')}
          </dd>
        </div>
      </dl>

      <div className="flex items-center justify-between text-xs text-slate-600">
        <span>
          Method: <strong className="text-slate-900">{paymentMethod || 'Unpaid'}</strong> · Zoho
          Books: <strong className="text-slate-900">{zohoBooksSyncStatus}</strong>
        </span>
        <button
          type="button"
          onClick={onSyncZoho}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Sync Zoho Books
        </button>
      </div>
    </section>
  );
};
