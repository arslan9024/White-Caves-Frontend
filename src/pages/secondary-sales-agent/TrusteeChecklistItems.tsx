import React, { FC } from 'react';
import { CheckCircle2, FileUp, MinusCircle, XCircle } from 'lucide-react';
import type {
  ChecklistItemStatus,
  KycPartyRole,
  PartyContactDetails,
  SecondarySaleDealDto,
  TrusteeChecklistItemNumber,
} from '../../../shared/contracts/secondarySales.types';
import type { evaluateTrusteeTransferGate } from '../../../shared/domain/secondarySalesGate.fp';
import type { UpdateChecklistPayload } from './secondarySales.service';

type LiveGate = ReturnType<typeof evaluateTrusteeTransferGate>;

export interface TrusteeChecklistItemsProps {
  deal: SecondarySaleDealDto;
  liveGate: LiveGate;
  isCompleted: boolean;
  busy: boolean;
  contractFActivated: boolean;
  setContractFActivated: (v: boolean) => void;
  contractFRef: string;
  setContractFRef: (v: string) => void;
  seller: PartyContactDetails;
  setSeller: (v: PartyContactDetails) => void;
  buyer: PartyContactDetails;
  setBuyer: (v: PartyContactDetails) => void;
  kycFiles: Record<string, { passport?: File; eid?: File }>;
  setKycFiles: React.Dispatch<
    React.SetStateAction<Record<string, { passport?: File; eid?: File }>>
  >;
  runAction: (fn: () => Promise<void>) => Promise<void>;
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
}

const KYC_ITEM_ROLE: Partial<Record<TrusteeChecklistItemNumber, KycPartyRole>> = {
  4: 'SELLER',
  5: 'BUYER',
  8: 'POA_HOLDER',
};

function statusBadgeClass(status: ChecklistItemStatus): string {
  if (status === 'PASSED') return 'ssp-badge ssp-badge--passed';
  if (status === 'FAILED') return 'ssp-badge ssp-badge--failed';
  return 'ssp-badge ssp-badge--skipped';
}

function StatusIcon({ status }: { status: ChecklistItemStatus }) {
  if (status === 'PASSED') return <CheckCircle2 size={13} aria-hidden="true" />;
  if (status === 'FAILED') return <XCircle size={13} aria-hidden="true" />;
  return <MinusCircle size={13} aria-hidden="true" />;
}

export const TrusteeChecklistItems: FC<TrusteeChecklistItemsProps> = ({
  deal,
  liveGate,
  isCompleted,
  busy,
  contractFActivated,
  setContractFActivated,
  contractFRef,
  setContractFRef,
  seller,
  setSeller,
  buyer,
  setBuyer,
  kycFiles,
  setKycFiles,
  runAction,
  onUpdateChecklist,
  onUploadPdf,
  onMergeKyc,
}) => {
  const renderContactFields = (
    roleLabel: string,
    contact: PartyContactDetails,
    onChange: (c: PartyContactDetails) => void
  ) => (
    <>
      <input
        className="ssp-input"
        aria-label={`${roleLabel} Full Name`}
        placeholder={`${roleLabel} Name`}
        value={contact.fullName}
        onChange={e => onChange({ ...contact, fullName: e.target.value })}
      />
      <input
        className="ssp-input"
        aria-label={`${roleLabel} E.164 Mobile`}
        placeholder="+971501234567"
        value={contact.mobileE164}
        onChange={e => onChange({ ...contact, mobileE164: e.target.value })}
      />
      <input
        className="ssp-input"
        aria-label={`${roleLabel} Email`}
        placeholder={`${roleLabel.toLowerCase()}@example.com`}
        value={contact.email}
        onChange={e => onChange({ ...contact, email: e.target.value })}
      />
    </>
  );

  return (
    <div className="ssp-checklist-list" data-testid="trustee-checklist-items">
      {liveGate.items.map(item => {
        const kycRole = KYC_ITEM_ROLE[item.itemNumber];
        const pair = kycRole ? (kycFiles[kycRole] ?? {}) : {};
        const showPdfUpload = item.itemNumber !== 6 && item.status !== 'SKIPPED_OPTIONAL';
        return (
          <div
            key={item.key}
            className="ssp-checklist-item"
            data-testid={`checklist-item-${item.itemNumber}`}
          >
            <div className="ssp-checklist-top">
              <span className="ssp-checklist-name">
                {item.itemNumber}. {item.label}
              </span>
              <span
                className={statusBadgeClass(item.status)}
                data-testid={`checklist-status-${item.itemNumber}`}
              >
                <StatusIcon status={item.status} />
                {item.status}
              </span>
            </div>
            <div className="ssp-checklist-msg">{item.message}</div>

            {item.itemNumber === 3 && item.status !== 'SKIPPED_OPTIONAL' && (
              <div className="ssp-field-grid">
                <label className="ssp-checkbox-label">
                  <input
                    type="checkbox"
                    checked={contractFActivated}
                    disabled={isCompleted}
                    onChange={e => {
                      const checked = e.target.checked;
                      setContractFActivated(checked);
                      void runAction(() =>
                        onUpdateChecklist(deal.id, {
                          contractFActivated: checked,
                          contractFReference: contractFRef || null,
                        })
                      );
                    }}
                  />
                  Activated in Dubai REST
                </label>
                <input
                  className="ssp-input"
                  aria-label="Contract F Reference"
                  placeholder="Dubai REST Contract F Ref"
                  value={contractFRef}
                  disabled={isCompleted}
                  onChange={e => setContractFRef(e.target.value)}
                />
              </div>
            )}

            {item.itemNumber === 6 && item.status !== 'SKIPPED_OPTIONAL' && (
              <div className="ssp-field-grid">
                {renderContactFields('Seller', seller, setSeller)}
                {renderContactFields('Buyer', buyer, setBuyer)}
                <button
                  type="button"
                  className="ssp-btn ssp-btn--secondary"
                  disabled={isCompleted || busy}
                  onClick={() =>
                    void runAction(() => onUpdateChecklist(deal.id, { seller, buyer }))
                  }
                >
                  Save Contacts
                </button>
              </div>
            )}

            {showPdfUpload && (
              <label className="ssp-label">
                <FileUp size={12} aria-hidden="true" /> Upload PDF Only (Item {item.itemNumber})
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  disabled={isCompleted || busy}
                  aria-label={`Upload PDF Item ${item.itemNumber}`}
                  onChange={e => {
                    const f = e.target.files?.[0];
                    if (f) void runAction(() => onUploadPdf(deal.id, item.itemNumber, f));
                  }}
                />
              </label>
            )}

            {kycRole && item.status !== 'SKIPPED_OPTIONAL' && (
              <div className="ssp-field-grid">
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  aria-label={`${kycRole} Passport Scan`}
                  onChange={e => {
                    const f = e.target.files?.[0];
                    setKycFiles(p => ({ ...p, [kycRole]: { ...p[kycRole], passport: f } }));
                  }}
                />
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  aria-label={`${kycRole} Emirates ID Scan`}
                  onChange={e => {
                    const f = e.target.files?.[0];
                    setKycFiles(p => ({ ...p, [kycRole]: { ...p[kycRole], eid: f } }));
                  }}
                />
                <button
                  type="button"
                  className="ssp-btn ssp-btn--secondary"
                  data-testid={`merge-kyc-${kycRole}`}
                  disabled={isCompleted || busy || !pair.passport || !pair.eid}
                  onClick={() => {
                    if (pair.passport && pair.eid)
                      void runAction(() =>
                        onMergeKyc(deal.id, kycRole, pair.passport as File, pair.eid as File)
                      );
                  }}
                >
                  Merge Passport + Emirates ID PDF
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
