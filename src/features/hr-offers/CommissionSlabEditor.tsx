/**
 * CommissionSlabEditor.tsx — Interactive Commission Slab Editor & Live GCI Simulator (AEG-042)
 */

import React, { useMemo, useState } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import {
  DEFAULT_COMMISSION_SLABS,
  simulateCommissionSlab,
  validateCommissionSlabs,
  type CommissionCalculationMode,
  type CommissionSlabTier,
} from '../../../shared/contracts/commissionSlab.fp';

interface CommissionSlabEditorProps {
  slabs: CommissionSlabTier[];
  mode: CommissionCalculationMode;
  onChangeSlabs: (next: CommissionSlabTier[]) => void;
  onChangeMode: (mode: CommissionCalculationMode) => void;
}

export const CommissionSlabEditor: React.FC<CommissionSlabEditorProps> = ({
  slabs,
  mode,
  onChangeSlabs,
  onChangeMode,
}) => {
  const [sampleGci, setSampleGci] = useState<number>(120_000);

  const validation = useMemo(() => validateCommissionSlabs(slabs), [slabs]);
  const simulation = useMemo(
    () => simulateCommissionSlab(sampleGci, slabs, mode),
    [sampleGci, slabs, mode]
  );

  const handlePercentChange = (index: number, pct: number) => {
    const next = slabs.map((tier, idx) =>
      idx === index ? { ...tier, agentSharePercent: pct } : tier
    );
    onChangeSlabs(next);
  };

  const handleReset = () => {
    onChangeSlabs(DEFAULT_COMMISSION_SLABS.map(t => ({ ...t })));
  };

  return (
    <section className="hr-offer-card">
      <div className="hr-offer-card-header">
        <div className="hr-offer-title-row">
          <Calculator size={18} />
          <h3>Commission Slab Structure &amp; Live Simulator</h3>
        </div>
        <div className="hr-offer-actions-inline">
          <select
            aria-label="Commission calculation mode"
            value={mode}
            onChange={e => onChangeMode(e.target.value as CommissionCalculationMode)}
            className="hr-offer-input hr-offer-input--compact"
          >
            <option value="PROGRESSIVE">Progressive (Marginal)</option>
            <option value="FLAT">Flat Bracket</option>
          </select>
          <button type="button" className="hr-offer-btn hr-offer-btn--ghost" onClick={handleReset}>
            <RotateCcw size={14} /> Reset Default
          </button>
        </div>
      </div>

      {!validation.valid && (
        <div className="hr-offer-alert hr-offer-alert--error" role="alert">
          {validation.errors.join(' ')}
        </div>
      )}

      <table className="hr-offer-table">
        <thead>
          <tr>
            <th>GCI Range (AED)</th>
            <th>Agent Share (%)</th>
            <th>Company Share (%)</th>
          </tr>
        </thead>
        <tbody>
          {slabs.map((tier, idx) => (
            <tr key={`${tier.minAed}-${tier.maxAed ?? 'plus'}`}>
              <td>
                AED {tier.minAed.toLocaleString('en-US')}{' '}
                {tier.maxAed === null
                  ? '& onwards'
                  : `– AED ${tier.maxAed.toLocaleString('en-US')}`}
              </td>
              <td>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={tier.agentSharePercent}
                  onChange={e => handlePercentChange(idx, Number(e.target.value))}
                  className="hr-offer-input hr-offer-input--num"
                  aria-label={`Tier ${idx + 1} agent share percent`}
                />
              </td>
              <td>{Math.max(0, 100 - tier.agentSharePercent)}%</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="hr-offer-sim-bar">
        <label className="hr-offer-field">
          <span>Simulate Gross GCI (AED)</span>
          <input
            type="number"
            min={0}
            step={5000}
            value={sampleGci}
            onChange={e => setSampleGci(Number(e.target.value) || 0)}
            className="hr-offer-input"
          />
        </label>
        <div className="hr-offer-sim-kpis">
          <div>
            <span className="hr-offer-kpi-label">Agent Payout</span>
            <strong className="hr-offer-kpi-value">
              AED {simulation.agentPayoutAed.toLocaleString('en-US')}
            </strong>
          </div>
          <div>
            <span className="hr-offer-kpi-label">House Share</span>
            <strong className="hr-offer-kpi-value">
              AED {simulation.houseShareAed.toLocaleString('en-US')}
            </strong>
          </div>
          <div>
            <span className="hr-offer-kpi-label">Effective Rate</span>
            <strong className="hr-offer-kpi-value">{simulation.effectiveAgentPercent}%</strong>
          </div>
        </div>
      </div>
    </section>
  );
};
