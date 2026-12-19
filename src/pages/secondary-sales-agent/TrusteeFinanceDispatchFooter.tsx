import React, { FC } from 'react';
import { Send } from 'lucide-react';
import type { SecondarySaleDealDto } from '../../../shared/contracts/secondarySales.types';

export interface TrusteeFinanceDispatchFooterProps {
  deal: SecondarySaleDealDto;
  isCompleted: boolean;
  busy: boolean;
  onClearFinance: () => void;
}

export const TrusteeFinanceDispatchFooter: FC<TrusteeFinanceDispatchFooterProps> = ({
  deal,
  isCompleted,
  busy,
  onClearFinance,
}) => (
  <>
    <section className="ssp-finance-box" data-testid="stage7-finance-summary">
      <h3 className="ssp-column-title">Stage 7 · 5% UAE FTA VAT &amp; Commission Clearance</h3>
      <div className="ssp-card-meta">
        <span>
          Gross Commission ({deal.financeSummary.commissionRatePct}%): AED{' '}
          {deal.financeSummary.grossCommissionAed.toLocaleString()}
        </span>
        <span>
          5% VAT: AED {deal.financeSummary.vatAmountAed.toLocaleString()} · Total w/ VAT: AED{' '}
          {deal.financeSummary.totalCommissionWithVatAed.toLocaleString()}
        </span>
        <span>
          Invoice: {deal.financeSummary.vatInvoiceNumber ?? 'Pending'} · Cleared:{' '}
          {deal.financeSummary.canClearStage7 ? 'YES' : 'NO'}
        </span>
      </div>
      <button
        type="button"
        className="ssp-btn ssp-btn--secondary"
        disabled={isCompleted || busy || deal.financeSummary.canClearStage7}
        onClick={onClearFinance}
      >
        Clear 5% VAT &amp; Commission (Stage 7)
      </button>
    </section>

    {deal.dispatchPacket && (
      <section className="ssp-dispatch-box" data-testid="trustee-dispatch-packet-preview">
        <div className="ssp-checklist-top">
          <strong className="ssp-column-title">
            <Send size={13} aria-hidden="true" /> Trustee Dispatch Packet (
            {deal.dispatchPacket.recipientEmail})
          </strong>
          <span className="ssp-badge ssp-badge--passed">{deal.dispatchStatus}</span>
        </div>
        <div className="ssp-card-meta">
          <span>
            Packet ID: {deal.dispatchPacket.packetId} · Supervisor:{' '}
            {deal.dispatchPacket.supervisorName} ({deal.dispatchPacket.supervisorCode})
          </span>
          <span>Subject: {deal.dispatchPacket.subject}</span>
          <span>
            Appointment: {deal.dispatchPacket.proposedAppointmentDateIso} · Manifest:{' '}
            {deal.dispatchPacket.checklistManifest.length} items
          </span>
        </div>
      </section>
    )}
  </>
);
