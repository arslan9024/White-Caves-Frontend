import React from 'react';
import { CheckCircle2, Clock, ShieldCheck } from 'lucide-react';

export interface OfferApprovalCardProps {
  offerId: string;
  annualRentAed: number;
  proposedCheques: number;
  securityDepositAed: number;
  maintenanceThresholdAed: number;
  tenantApprovedAt?: string | null;
  landlordApprovedAt?: string | null;
  onApproveTenant?: () => void;
  onApproveLandlord?: () => void;
}

export const OfferApprovalCard: React.FC<OfferApprovalCardProps> = ({
  offerId,
  annualRentAed,
  proposedCheques,
  securityDepositAed,
  maintenanceThresholdAed,
  tenantApprovedAt,
  landlordApprovedAt,
  onApproveTenant,
  onApproveLandlord,
}) => {
  const dualApproved = Boolean(tenantApprovedAt && landlordApprovedAt);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Stage 6 — Dual-Party Offer Approval
          </h3>
          <p className="text-xs text-slate-500">Offer Ref: {offerId}</p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
            dualApproved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
          }`}
        >
          {dualApproved ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <Clock className="h-3.5 w-3.5" />
          )}
          {dualApproved ? 'Locked for Contract' : 'Awaiting Dual Approval'}
        </span>
      </div>

      <dl className="mb-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-slate-500">Annual Rent</dt>
          <dd className="font-semibold text-slate-900">
            AED {annualRentAed.toLocaleString('en-AE')}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Cheques</dt>
          <dd className="font-semibold text-slate-900">{proposedCheques}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Security Deposit</dt>
          <dd className="font-semibold text-slate-900">
            AED {securityDepositAed.toLocaleString('en-AE')}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Minor Maintenance</dt>
          <dd className="font-semibold text-slate-900">
            AED {maintenanceThresholdAed.toLocaleString('en-AE')}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={Boolean(tenantApprovedAt)}
          onClick={onApproveTenant}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white disabled:opacity-50"
        >
          <ShieldCheck className="h-4 w-4" />
          {tenantApprovedAt ? 'Tenant Approved' : 'Record Tenant Approval'}
        </button>
        <button
          type="button"
          disabled={Boolean(landlordApprovedAt)}
          onClick={onApproveLandlord}
          className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-xs font-medium text-white disabled:opacity-50"
        >
          <ShieldCheck className="h-4 w-4" />
          {landlordApprovedAt ? 'Landlord Approved' : 'Record Landlord Approval'}
        </button>
      </div>
    </section>
  );
};
