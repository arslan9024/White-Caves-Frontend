/**
 * @file src/pages/secondary-sales-agent/TrusteeChecklistPanel.tsx
 * @description Interactive 1-9 DLD Trustee Transfer checklist, KYC PDF merger, Stage 7 VAT summary, and appointment scheduling lock.
 * @compliance AEG-042 (< 350 lines), whitecaves-ui-library (lucide-react only, zero inline styles)
 */

import React, { FC, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Calendar, Lock, ShieldCheck, Unlock } from 'lucide-react';
import {
  DEFAULT_TRUSTEE_CENTER_NAME,
  TRUSTEE_OFFICE_EMAIL,
} from '../../../shared/contracts/secondarySales.constants';
import type {
  KycPartyRole,
  PartyContactDetails,
  SecondarySaleDealDto,
  TrusteeChecklistItemNumber,
} from '../../../shared/contracts/secondarySales.types';
import { evaluateTrusteeTransferGate } from '../../../shared/domain/secondarySalesGate.fp';
import type { ScheduleTrusteePayload, UpdateChecklistPayload } from './secondarySales.service';
import { TrusteeChecklistItems } from './TrusteeChecklistItems';
import { TrusteeFinanceDispatchFooter } from './TrusteeFinanceDispatchFooter';

interface TrusteeChecklistPanelProps {
  deal: SecondarySaleDealDto;
  onUpdateChecklist: (dealId: string, payload: UpdateChecklistPayload) => Promise<void>;
  onUploadPdf: (
    dealId: string,
    itemNumber: TrusteeChecklistItemNumber,
    file: File
  ) => Promise<void>;
  onMergeKyc: (
    dealId: string,
    partyRole: KycPartyRole,
    passportFile: File,
    emiratesIdFile: File
  ) => Promise<void>;
  onClearFinance: (dealId: string) => Promise<void>;
  onScheduleTrustee: (dealId: string, payload: ScheduleTrusteePayload) => Promise<void>;
}

const EMPTY_CONTACT: PartyContactDetails = { fullName: '', mobileE164: '', email: '' };

function toDateTimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return '';
  const trimmed = iso.trim();
  return trimmed.length >= 16 ? trimmed.slice(0, 16) : trimmed;
}

export const TrusteeChecklistPanel: FC<TrusteeChecklistPanelProps> = ({
  deal,
  onUpdateChecklist,
  onUploadPdf,
  onMergeKyc,
  onClearFinance,
  onScheduleTrustee,
}) => {
  const [hasPoa, setHasPoa] = useState(deal.hasPowerOfAttorney);
  const [poaAttested, setPoaAttested] = useState(deal.poaAttested);
  const [requiresValuation, setRequiresValuation] = useState(deal.requiresValuationReport);
  const [contractFActivated, setContractFActivated] = useState(deal.contractFActivated);
  const [contractFRef, setContractFRef] = useState(deal.contractFReference ?? '');
  const [seller, setSeller] = useState<PartyContactDetails>(deal.seller ?? EMPTY_CONTACT);
  const [buyer, setBuyer] = useState<PartyContactDetails>(deal.buyer ?? EMPTY_CONTACT);
  const [appointmentIso, setAppointmentIso] = useState(
    toDateTimeLocalValue(deal.proposedAppointmentDateIso)
  );
  const [trusteeCenter, setTrusteeCenter] = useState(
    deal.trusteeCenterName ?? DEFAULT_TRUSTEE_CENTER_NAME
  );
  const [kycFiles, setKycFiles] = useState<Record<string, { passport?: File; eid?: File }>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setHasPoa(deal.hasPowerOfAttorney);
    setPoaAttested(deal.poaAttested);
    setRequiresValuation(deal.requiresValuationReport);
    setContractFActivated(deal.contractFActivated);
    setContractFRef(deal.contractFReference ?? '');
    setSeller(deal.seller ?? EMPTY_CONTACT);
    setBuyer(deal.buyer ?? EMPTY_CONTACT);
    setAppointmentIso(toDateTimeLocalValue(deal.proposedAppointmentDateIso));
    setTrusteeCenter(deal.trusteeCenterName ?? DEFAULT_TRUSTEE_CENTER_NAME);
  }, [deal]);

  const liveGate = useMemo(
    () =>
      evaluateTrusteeTransferGate({
        businessActivity: deal.businessActivity,
        titleDeedPdf: deal.checklistDocs.titleDeedPdf,
        developerNocPdf: deal.checklistDocs.developerNocPdf,
        contractFPdf: deal.checklistDocs.contractFPdf,
        contractFActivatedInDubaiRest: contractFActivated,
        sellerMergedKycPdf: deal.checklistDocs.sellerMergedKycPdf,
        buyerMergedKycPdf: deal.checklistDocs.buyerMergedKycPdf,
        seller,
        buyer,
        hasPowerOfAttorney: hasPoa,
        poaAttested,
        attestedPoaPdf: deal.checklistDocs.attestedPoaPdf,
        poaHolderMergedKycPdf: deal.checklistDocs.poaHolderMergedKycPdf,
        requiresValuationReport: requiresValuation,
        valuationReportPdf: deal.checklistDocs.valuationReportPdf,
        proposedAppointmentDateIso: appointmentIso || null,
        appointmentLocked: Boolean(deal.appointmentLockedAtIso),
        vatInvoiceIssued: Boolean(deal.financeSummary.vatInvoiceNumber),
        vatCleared: deal.financeSummary.vatCleared,
        commissionCleared: deal.financeSummary.commissionCleared,
      }),
    [
      deal,
      hasPoa,
      poaAttested,
      requiresValuation,
      contractFActivated,
      seller,
      buyer,
      appointmentIso,
    ]
  );

  const isCompleted = Boolean(deal.completedAtIso);
  const runAction = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside
      className="ssp-panel"
      data-testid="trustee-checklist-panel"
      aria-label="1-9 DLD Trustee Gate"
    >
      <div className="ssp-panel-header">
        <div>
          <h2 className="ssp-panel-title">
            {deal.dealNumber} · {deal.title}
          </h2>
          <p className="ssp-subtitle">
            Stage {deal.stageNumber}/8 · {deal.supervisorName} ({deal.supervisorCode})
          </p>
        </div>
        <span
          className={`ssp-badge ${liveGate.trusteeGateBypassed ? 'ssp-badge--info' : 'ssp-badge--passed'}`}
        >
          {liveGate.trusteeGateBypassed
            ? 'Trustee Gate Bypassed'
            : `${liveGate.passedCount}/9 Passed`}
        </span>
      </div>

      {liveGate.trusteeGateBypassed && (
        <div
          className="ssp-supervisor-banner ssp-supervisor-banner--bypass"
          data-testid="off-plan-bypass-notice"
        >
          <div className="ssp-supervisor-meta">
            <ShieldCheck size={18} aria-hidden="true" />
            <span className="ssp-supervisor-desc">
              OFF_PLAN_PRIMARY (Claire Sinclair · SUP-OP-06 · Floor 6): Developer SPA &amp; Oqood
              track — 1–9 DLD Trustee Gate &amp; {TRUSTEE_OFFICE_EMAIL} dispatch bypassed. Stage 7
              5% VAT &amp; commission clearance enforced.
            </span>
          </div>
        </div>
      )}

      <div className="ssp-toggles-row">
        <label className="ssp-checkbox-label">
          <input
            type="checkbox"
            checked={hasPoa}
            disabled={isCompleted}
            onChange={e => {
              const checked = e.target.checked;
              setHasPoa(checked);
              void runAction(() => onUpdateChecklist(deal.id, { hasPowerOfAttorney: checked }));
            }}
          />
          Power of Attorney (POA)
        </label>
        {hasPoa && (
          <label className="ssp-checkbox-label">
            <input
              type="checkbox"
              checked={poaAttested}
              disabled={isCompleted}
              onChange={e => {
                const checked = e.target.checked;
                setPoaAttested(checked);
                void runAction(() => onUpdateChecklist(deal.id, { poaAttested: checked }));
              }}
            />
            POA Attested
          </label>
        )}
        <label className="ssp-checkbox-label">
          <input
            type="checkbox"
            checked={requiresValuation}
            disabled={isCompleted}
            onChange={e => {
              const checked = e.target.checked;
              setRequiresValuation(checked);
              void runAction(() =>
                onUpdateChecklist(deal.id, { requiresValuationReport: checked })
              );
            }}
          />
          Valuation Report Required
        </label>
      </div>

      <TrusteeChecklistItems
        deal={deal}
        liveGate={liveGate}
        isCompleted={isCompleted}
        busy={busy}
        contractFActivated={contractFActivated}
        setContractFActivated={setContractFActivated}
        contractFRef={contractFRef}
        setContractFRef={setContractFRef}
        seller={seller}
        setSeller={setSeller}
        buyer={buyer}
        setBuyer={setBuyer}
        kycFiles={kycFiles}
        setKycFiles={setKycFiles}
        runAction={runAction}
        onUpdateChecklist={onUpdateChecklist}
        onUploadPdf={onUploadPdf}
        onMergeKyc={onMergeKyc}
      />

      <TrusteeFinanceDispatchFooter
        deal={deal}
        isCompleted={isCompleted}
        busy={busy}
        onClearFinance={() => void runAction(() => onClearFinance(deal.id))}
      />

      {!liveGate.trusteeGateBypassed && liveGate.blockingErrors.length > 0 && (
        <div className="ssp-blocking-box" data-testid="trustee-blocking-errors">
          <div className="ssp-toast-content">
            <AlertTriangle size={15} aria-hidden="true" />
            <strong className="ssp-label">Scheduling Gate Blocked</strong>
          </div>
          <ul className="ssp-blocking-list">
            {liveGate.blockingErrors.map(err => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="ssp-field-grid">
        <div className="ssp-field">
          <label className="ssp-label" htmlFor="trustee-appointment-date">
            <Calendar size={12} aria-hidden="true" /> DLD Trustee Appointment Date &amp; Time
          </label>
          <input
            id="trustee-appointment-date"
            data-testid="trustee-appointment-input"
            type="datetime-local"
            className="ssp-input"
            value={appointmentIso}
            disabled={isCompleted}
            onChange={e => setAppointmentIso(e.target.value)}
          />
        </div>
        <div className="ssp-field">
          <label className="ssp-label" htmlFor="trustee-center-name">
            Trustee Center
          </label>
          <input
            id="trustee-center-name"
            className="ssp-input"
            value={trusteeCenter}
            disabled={isCompleted}
            onChange={e => setTrusteeCenter(e.target.value)}
          />
        </div>
      </div>

      <button
        type="button"
        data-testid="schedule-trustee-btn"
        className="ssp-btn ssp-btn--primary ssp-btn--full"
        disabled={
          isCompleted || busy || (!liveGate.trusteeGateBypassed && !liveGate.canScheduleTrustee)
        }
        onClick={() =>
          void runAction(() =>
            onScheduleTrustee(deal.id, {
              proposedAppointmentDateIso: appointmentIso
                ? new Date(appointmentIso).toISOString()
                : new Date().toISOString(),
              trusteeCenterName: trusteeCenter,
            })
          )
        }
      >
        {liveGate.trusteeGateBypassed || liveGate.canScheduleTrustee ? (
          <Unlock size={15} aria-hidden="true" />
        ) : (
          <Lock size={15} aria-hidden="true" />
        )}
        <span>Schedule DLD Trustee Transfer</span>
      </button>
    </aside>
  );
};
