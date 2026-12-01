import React, { useState } from 'react';
import { Calculator, FileText } from 'lucide-react';
import {
  calculateDecree43MaxIncreasePercent,
  calculateNewRenewalRentAed,
} from './ReraRenewalCalculator.logic';

export const ReraRenewalCalculatorView: React.FC = () => {
  const [currentRent, setCurrentRent] = useState(95000);
  const [reraAvg, setReraAvg] = useState(115000);
  const [noticeGenerated, setNoticeGenerated] = useState(false);

  const maxPct = calculateDecree43MaxIncreasePercent(currentRent, reraAvg);
  const newRent = calculateNewRenewalRentAed(currentRent, reraAvg);

  return (
    <section className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
      <header className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2">
        <Calculator className="w-5 h-5 text-[var(--wc-red)]" />
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          90-Day RERA Renewal &amp; Decree 43 Calculator
        </h2>
      </header>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-[var(--text-secondary)]">Current Rent (AED)</span>
          <input
            type="number"
            value={currentRent}
            onChange={e => setCurrentRent(Number(e.target.value))}
            className="w-full px-3 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[var(--text-secondary)]">RERA Index Avg (AED)</span>
          <input
            type="number"
            value={reraAvg}
            onChange={e => setReraAvg(Number(e.target.value))}
            className="w-full px-3 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          />
        </label>
      </div>
      <div className="p-3 rounded-lg bg-[var(--bg-surface)] flex items-center justify-between text-xs">
        <span>
          Max Increase: <strong>{maxPct}%</strong> · Proposed Rent:{' '}
          <strong>AED {newRent.toLocaleString('en-AE')}</strong>
        </span>
        <button
          type="button"
          onClick={() => setNoticeGenerated(true)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[var(--wc-red)] text-white font-semibold"
        >
          <FileText className="w-3.5 h-3.5" />
          {noticeGenerated ? '90-Day Notice Ready' : 'Generate 90-Day Notice'}
        </button>
      </div>
    </section>
  );
};

export default ReraRenewalCalculatorView;
