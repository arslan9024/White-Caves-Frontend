import React, { useState } from 'react';
import { FileCheck2 } from 'lucide-react';
import { DLD_WIZARD_STEPS, getNextStep, getPrevStep } from './DldTenancyWizard.logic';

export const DldTenancyWizardView: React.FC = () => {
  const [step, setStep] = useState(0);

  return (
    <section className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-4">
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
        <div className="flex items-center gap-2">
          <FileCheck2 className="w-5 h-5 text-[var(--wc-red)]" />
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Guided 12-Step DLD Tenancy Wizard
          </h2>
        </div>
        <span className="text-xs font-semibold text-[var(--wc-red)]">
          Step {step + 1} / {DLD_WIZARD_STEPS.length}
        </span>
      </header>
      <div className="p-3 rounded-lg bg-[var(--bg-surface)] text-sm font-medium text-[var(--text-primary)]">
        {DLD_WIZARD_STEPS[step]}
      </div>
      <div className="flex justify-between">
        <button
          type="button"
          onClick={() => setStep(s => getPrevStep(s))}
          disabled={step === 0}
          className="px-3 py-1.5 rounded text-xs border border-[var(--border-subtle)] disabled:opacity-40"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => setStep(s => getNextStep(s))}
          className="px-3 py-1.5 rounded text-xs font-semibold bg-[var(--wc-red)] text-white"
        >
          {step === DLD_WIZARD_STEPS.length - 1 ? 'Stamp DLD PDF' : 'Next Step'}
        </button>
      </div>
    </section>
  );
};

export default DldTenancyWizardView;
