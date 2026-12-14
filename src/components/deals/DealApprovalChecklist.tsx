import React from 'react';
import { CheckCircle2, Clock, FileText, ShieldCheck } from 'lucide-react';

export interface DealApprovalChecklistProps {
  track: 'SALE' | 'LEASING';
  formASigned: boolean;
  formBSigned: boolean;
  formFSellerSigned: boolean;
  formFBuyerSigned: boolean;
  tenancyTenantSigned: boolean;
  tenancyLandlordSigned: boolean;
  vatCleared: boolean;
  onApproveStep?: (step: string) => void;
}

export const DealApprovalChecklist: React.FC<DealApprovalChecklistProps> = ({
  track,
  formASigned,
  formBSigned,
  formFSellerSigned,
  formFBuyerSigned,
  tenancyTenantSigned,
  tenancyLandlordSigned,
  vatCleared,
  onApproveStep,
}) => {
  const steps =
    track === 'SALE'
      ? [
          { key: 'FORM_A', label: 'Form A (Seller Listing)', done: formASigned },
          { key: 'FORM_B', label: 'Form B (Buyer Representation)', done: formBSigned },
          { key: 'FORM_F_SELLER', label: 'Form F (Seller Signature)', done: formFSellerSigned },
          { key: 'FORM_F_BUYER', label: 'Form F (Buyer Signature)', done: formFBuyerSigned },
          { key: 'VAT_CLEARED', label: 'UAE 5% VAT Cleared', done: vatCleared },
        ]
      : [
          { key: 'TENANCY_TENANT', label: 'Unified Tenancy (Tenant)', done: tenancyTenantSigned },
          {
            key: 'TENANCY_LANDLORD',
            label: 'Unified Tenancy (Landlord)',
            done: tenancyLandlordSigned,
          },
          { key: 'VAT_CLEARED', label: 'UAE 5% VAT Cleared', done: vatCleared },
        ];

  const allReady = steps.every(s => s.done);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-red-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {track === 'SALE' ? 'Sale Track Approvals' : 'Leasing Track Approvals'}
          </h3>
        </div>
        {allReady && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" /> DLD Ready
          </span>
        )}
      </div>

      <ul className="space-y-2">
        {steps.map(step => (
          <li
            key={step.key}
            className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm dark:border-slate-800"
          >
            <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              {step.done ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              ) : (
                <Clock className="h-4 w-4 text-amber-500" />
              )}
              {step.label}
            </span>
            {!step.done && onApproveStep && (
              <button
                type="button"
                onClick={() => onApproveStep(step.key)}
                className="rounded-md bg-red-500 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-600"
              >
                Approve
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};
