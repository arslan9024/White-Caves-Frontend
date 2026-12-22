import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ChequeScheduleItem, chequeCountToFrequencyLabel } from '../utils/generatePdcSchedule';
import { CHEQUE_COUNTS, ChequeCount, parseChequeCount } from './LeasingIntakeModal.fp';

export interface SummaryItem {
  term: string;
  value: string;
}

interface Step3Props {
  chequeCount: ChequeCount;
  onChequeCountChange: (value: ChequeCount) => void;
  onGenerateSchedule: () => void;
  pdcSchedule: ChequeScheduleItem[];
  onBack: () => void;
  onNext: () => void;
}

export const LeasingIntakePdcStep: React.FC<Step3Props> = ({
  chequeCount,
  onChequeCountChange,
  onGenerateSchedule,
  pdcSchedule,
  onBack,
  onNext,
}) => (
  <div>
    <h3 className="leasing-intake-step-heading">Step 3 – PDC Cheque Schedule</h3>
    <div className="leasing-intake-field">
      <label htmlFor="lease-cheque-count" className="leasing-intake-label">
        Payment Frequency
      </label>
      <select
        id="lease-cheque-count"
        className="leasing-intake-input"
        value={chequeCount}
        onChange={e => onChequeCountChange(parseChequeCount(e.target.value))}
      >
        {CHEQUE_COUNTS.map(count => (
          <option key={count} value={count}>
            {chequeCountToFrequencyLabel(count)}
          </option>
        ))}
      </select>
    </div>
    <button
      type="button"
      className="leasing-intake-btn leasing-intake-btn--primary leasing-intake-schedule-btn"
      onClick={onGenerateSchedule}
    >
      Generate Schedule
    </button>
    {pdcSchedule.length > 0 && (
      <div className="leasing-intake-table-wrap">
        <table className="leasing-intake-table">
          <thead>
            <tr>
              <th>Cheque #</th>
              <th>Bank</th>
              <th>Due Date</th>
              <th>Amount (AED)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {pdcSchedule.map(item => (
              <tr key={item.chequeNumber}>
                <td>{item.chequeNumber}</td>
                <td>{item.bankName}</td>
                <td>{item.dueDate}</td>
                <td>{item.amountAED.toLocaleString()}</td>
                <td>{item.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
    <div className="leasing-intake-actions">
      <button
        type="button"
        className="leasing-intake-btn leasing-intake-btn--secondary"
        onClick={onBack}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back</span>
      </button>
      <button
        type="button"
        className="leasing-intake-btn leasing-intake-btn--primary"
        onClick={onNext}
      >
        <span>Next</span>
        <ArrowRight size={16} aria-hidden="true" />
      </button>
    </div>
  </div>
);

interface Step4Props {
  summaryItems: SummaryItem[];
  finalize: boolean;
  onFinalizeChange: (checked: boolean) => void;
  loading: boolean;
  onBack: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export const LeasingIntakeReviewStep: React.FC<Step4Props> = ({
  summaryItems,
  finalize,
  onFinalizeChange,
  loading,
  onBack,
  onSubmit,
}) => (
  <form onSubmit={onSubmit}>
    <h3 className="leasing-intake-step-heading">Step 4 – Review & Submit</h3>
    <div className="leasing-intake-summary-card">
      <dl className="leasing-intake-summary-grid">
        {summaryItems.map(entry => (
          <div key={entry.term} className="leasing-intake-summary-item">
            <dt className="leasing-intake-summary-term">{entry.term}</dt>
            <dd className="leasing-intake-summary-value">{entry.value}</dd>
          </div>
        ))}
      </dl>
    </div>
    <label htmlFor="lease-finalize-confirm" className="leasing-intake-checkbox-label">
      <input
        id="lease-finalize-confirm"
        type="checkbox"
        checked={finalize}
        onChange={e => onFinalizeChange(e.target.checked)}
      />
      <span>Confirm I have verified all data</span>
    </label>
    <div className="leasing-intake-actions">
      <button
        type="button"
        className="leasing-intake-btn leasing-intake-btn--secondary"
        onClick={onBack}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back</span>
      </button>
      <button
        type="submit"
        className="leasing-intake-btn leasing-intake-btn--primary"
        disabled={!finalize || loading}
      >
        {loading ? 'Creating...' : 'Create Lease'}
      </button>
    </div>
  </form>
);

interface Step2Props {
  ejariNumber: string;
  onEjariNumberChange: (value: string) => void;
  ejariStatus: import('./LeasingIntakeModal.fp').EjariStatus;
  onEjariStatusChange: (value: import('./LeasingIntakeModal.fp').EjariStatus) => void;
  ejariStatuses: readonly import('./LeasingIntakeModal.fp').EjariStatus[];
  onBack: () => void;
  onNext: () => void;
}

export const LeasingIntakeEjariStep: React.FC<Step2Props> = ({
  ejariNumber,
  onEjariNumberChange,
  ejariStatus,
  onEjariStatusChange,
  ejariStatuses,
  onBack,
  onNext,
}) => (
  <div>
    <h3 className="leasing-intake-step-heading">Step 2 – Ejari Details</h3>
    <div className="leasing-intake-field">
      <label htmlFor="lease-ejari-number" className="leasing-intake-label">
        Ejari Number
      </label>
      <input
        id="lease-ejari-number"
        className="leasing-intake-input"
        placeholder="e.g. EJ-2026-0001"
        value={ejariNumber}
        onChange={e => onEjariNumberChange(e.target.value)}
      />
    </div>
    <div className="leasing-intake-field">
      <label htmlFor="lease-ejari-status" className="leasing-intake-label">
        Ejari Status
      </label>
      <select
        id="lease-ejari-status"
        className="leasing-intake-input"
        value={ejariStatus}
        onChange={e =>
          onEjariStatusChange(e.target.value as import('./LeasingIntakeModal.fp').EjariStatus)
        }
      >
        {ejariStatuses.map(status => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
    </div>
    <div className="leasing-intake-actions">
      <button
        type="button"
        className="leasing-intake-btn leasing-intake-btn--secondary"
        onClick={onBack}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back</span>
      </button>
      <button
        type="button"
        className="leasing-intake-btn leasing-intake-btn--primary"
        onClick={onNext}
      >
        <span>Next</span>
        <ArrowRight size={16} aria-hidden="true" />
      </button>
    </div>
  </div>
);
