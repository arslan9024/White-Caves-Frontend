import React, { useState } from 'react';
import { Building, UserCheck } from 'lucide-react';

export interface PortalPreviewViewProps {
  cluster: string;
  annualRentAed: number;
  netYieldPercent: number;
  nextPdcDate: string;
}

export const PortalPreviewView: React.FC<PortalPreviewViewProps> = ({
  cluster,
  annualRentAed,
  netYieldPercent,
  nextPdcDate,
}) => {
  const [mode, setMode] = useState<'LANDLORD' | 'TENANT'>('LANDLORD');

  return (
    <section className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
      <header className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
        <div className="flex items-center gap-2 font-bold text-sm text-[var(--text-primary)]">
          {mode === 'LANDLORD' ? (
            <Building className="w-4 h-4 text-[var(--wc-red)]" />
          ) : (
            <UserCheck className="w-4 h-4 text-[var(--wc-red)]" />
          )}
          {mode === 'LANDLORD' ? 'Landlord Portal Preview' : 'Tenant Portal Preview'}
        </div>
        <div className="flex gap-1">
          {(['LANDLORD', 'TENANT'] as const).map(m => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-2.5 py-1 rounded text-xs font-semibold ${
                mode === m
                  ? 'bg-[var(--wc-red)] text-white'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </header>
      <div className="p-3 rounded-lg bg-[var(--bg-surface)] text-xs space-y-1 text-[var(--text-secondary)]">
        <div>Cluster: {cluster} (DAMAC Hills 2)</div>
        <div>Annual Rent: AED {annualRentAed.toLocaleString('en-AE')}</div>
        {mode === 'LANDLORD' ? (
          <div>
            Net Yield: {netYieldPercent}% · Next PDC: {nextPdcDate}
          </div>
        ) : (
          <div>Next Cheque Due: {nextPdcDate} · Maintenance Tickets: Open</div>
        )}
      </div>
    </section>
  );
};

export default PortalPreviewView;
