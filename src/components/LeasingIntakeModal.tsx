import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, X } from 'lucide-react';
import {
  generatePdcSchedule,
  ChequeScheduleItem,
  chequeCountToFrequencyLabel,
} from '../utils/generatePdcSchedule';
import { useToast } from './Toast';
import {
  EJARI_STATUSES,
  EjariStatus,
  ChequeCount,
  Step,
  STEPS,
  buildSummaryItems,
  getNextStep,
  getPrevStep,
  parseEjariStatus,
  validateStep,
} from './LeasingIntakeModal.fp';
import {
  LeasingIntakeEjariStep,
  LeasingIntakePdcStep,
  LeasingIntakeReviewStep,
} from './LeasingIntakeReviewSteps';
import './LeasingIntakeModal.css';

export interface LeasingIntakeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Full-screen wizard modal for creating new Dubai lease contracts.
 */
export const LeasingIntakeModal: React.FC<LeasingIntakeModalProps> = ({ isOpen, onClose }) => {
  const toast = useToast();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [propertyId, setPropertyId] = useState('');
  const [tenantId, setTenantId] = useState('');
  const [landlordId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [monthlyRent, setMonthlyRent] = useState('');
  const [depositAmount, setDepositAmount] = useState('');

  const [ejariNumber, setEjariNumber] = useState('');
  const [ejariStatus, setEjariStatus] = useState<EjariStatus>('Pending');

  const [chequeCount, setChequeCount] = useState<ChequeCount>(1);
  const [pdcSchedule, setPdcSchedule] = useState<ChequeScheduleItem[]>([]);

  const [finalize, setFinalize] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNext = () => {
    const validationError = validateStep(step, {
      propertyId,
      tenantId,
      startDate,
      endDate,
      monthlyRent,
      depositAmount,
      ejariNumber,
      pdcScheduleLength: pdcSchedule.length,
    });
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setStep(prev => getNextStep(prev));
  };

  const handleBack = () => {
    setError(null);
    setStep(prev => getPrevStep(prev));
  };

  const handleGenerateSchedule = () => {
    const rent = Number(monthlyRent);
    if (!startDate || !Number.isFinite(rent) || rent <= 0) {
      setError('Valid Monthly Rent and Start Date are required to generate the PDC schedule.');
      return;
    }
    setError(null);
    setPdcSchedule(generatePdcSchedule(rent * 12, chequeCount, startDate));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!finalize) {
      setError('Please confirm that you have verified all lease data before submitting.');
      return;
    }

    setError(null);
    setLoading(true);
    const payload = {
      propertyId: propertyId.trim(),
      tenantId: tenantId.trim(),
      landlordId,
      startDate: startDate ? new Date(startDate).toISOString() : undefined,
      endDate: endDate ? new Date(endDate).toISOString() : undefined,
      monthlyRent: Number(monthlyRent),
      depositAmount: Number(depositAmount),
      ejariNumber: ejariNumber.trim(),
      ejariStatus,
      pdcSchedule,
    };

    try {
      const res = await fetch('/api/leases/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error(`Failed to create lease (HTTP ${res.status})`);
      }
      toast.success('Lease contract created successfully.');
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create lease contract.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const summaryItems = buildSummaryItems({
    propertyId,
    tenantId,
    startDate,
    endDate,
    monthlyRent,
    depositAmount,
    ejariNumber,
    ejariStatus,
    frequencyLabel: chequeCountToFrequencyLabel(chequeCount),
    pdcCount: pdcSchedule.length,
  });

  return (
    <div className="leasing-intake-overlay">
      <div
        className="leasing-intake-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="leasing-intake-modal-title"
      >
        <div className="leasing-intake-header">
          <h2 id="leasing-intake-modal-title" className="leasing-intake-title">
            Leasing Intake Wizard
          </h2>
          <button
            type="button"
            className="leasing-intake-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="leasing-intake-stepper" aria-label="Wizard progress">
          <ol className="leasing-intake-stepper-list">
            {STEPS.map(item => {
              const isActive = step === item.number;
              const isCompleted = step > item.number;
              const stateClass = isActive
                ? 'leasing-intake-step--active'
                : isCompleted
                  ? 'leasing-intake-step--completed'
                  : '';
              return (
                <li
                  key={item.number}
                  className={`leasing-intake-step ${stateClass}`.trim()}
                  aria-current={isActive ? 'step' : undefined}
                >
                  <span className="leasing-intake-step-badge">{item.number}</span>
                  <span>{item.label}</span>
                </li>
              );
            })}
          </ol>
        </nav>

        {error && (
          <div className="leasing-intake-alert" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {step === 1 && (
          <div>
            <h3 className="leasing-intake-step-heading">Step 1 – Core Lease Details</h3>
            <div className="leasing-intake-grid">
              <div className="leasing-intake-field">
                <label htmlFor="lease-property-id" className="leasing-intake-label">
                  Property ID
                </label>
                <input
                  id="lease-property-id"
                  className="leasing-intake-input"
                  placeholder="e.g. PROP-101"
                  value={propertyId}
                  onChange={e => setPropertyId(e.target.value)}
                />
              </div>
              <div className="leasing-intake-field">
                <label htmlFor="lease-tenant-id" className="leasing-intake-label">
                  Tenant ID
                </label>
                <input
                  id="lease-tenant-id"
                  className="leasing-intake-input"
                  placeholder="e.g. TEN-204"
                  value={tenantId}
                  onChange={e => setTenantId(e.target.value)}
                />
              </div>
              <div className="leasing-intake-field">
                <label htmlFor="lease-start-date" className="leasing-intake-label">
                  Start Date
                </label>
                <input
                  id="lease-start-date"
                  type="date"
                  className="leasing-intake-input"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                />
              </div>
              <div className="leasing-intake-field">
                <label htmlFor="lease-end-date" className="leasing-intake-label">
                  End Date
                </label>
                <input
                  id="lease-end-date"
                  type="date"
                  className="leasing-intake-input"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                />
              </div>
              <div className="leasing-intake-field">
                <label htmlFor="lease-monthly-rent" className="leasing-intake-label">
                  Monthly Rent (AED)
                </label>
                <input
                  id="lease-monthly-rent"
                  type="number"
                  min="1"
                  className="leasing-intake-input"
                  placeholder="e.g. 12000"
                  value={monthlyRent}
                  onChange={e => setMonthlyRent(e.target.value)}
                />
              </div>
              <div className="leasing-intake-field">
                <label htmlFor="lease-deposit-amount" className="leasing-intake-label">
                  Deposit (AED)
                </label>
                <input
                  id="lease-deposit-amount"
                  type="number"
                  min="0"
                  className="leasing-intake-input"
                  placeholder="e.g. 7200"
                  value={depositAmount}
                  onChange={e => setDepositAmount(e.target.value)}
                />
              </div>
            </div>
            <div className="leasing-intake-actions">
              <button
                type="button"
                className="leasing-intake-btn leasing-intake-btn--primary"
                onClick={handleNext}
              >
                <span>Next</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <LeasingIntakeEjariStep
            ejariNumber={ejariNumber}
            onEjariNumberChange={setEjariNumber}
            ejariStatus={ejariStatus}
            onEjariStatusChange={setEjariStatus}
            ejariStatuses={EJARI_STATUSES}
            onBack={handleBack}
            onNext={handleNext}
          />
        )}

        {step === 3 && (
          <LeasingIntakePdcStep
            chequeCount={chequeCount}
            onChequeCountChange={setChequeCount}
            onGenerateSchedule={handleGenerateSchedule}
            pdcSchedule={pdcSchedule}
            onBack={handleBack}
            onNext={handleNext}
          />
        )}

        {step === 4 && (
          <LeasingIntakeReviewStep
            summaryItems={summaryItems}
            finalize={finalize}
            onFinalizeChange={setFinalize}
            loading={loading}
            onBack={handleBack}
            onSubmit={handleSubmit}
          />
        )}
      </div>
    </div>
  );
};

export default LeasingIntakeModal;
