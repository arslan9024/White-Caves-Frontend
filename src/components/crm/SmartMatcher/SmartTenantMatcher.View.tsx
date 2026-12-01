import React from 'react';
import { Sparkles } from 'lucide-react';
import {
  matchUnitsForLead,
  type SmartMatchLead,
  type SmartMatchUnit,
} from './SmartTenantMatcher.logic';

export interface SmartTenantMatcherViewProps {
  lead: SmartMatchLead;
  units: SmartMatchUnit[];
}

export const SmartTenantMatcherView: React.FC<SmartTenantMatcherViewProps> = ({ lead, units }) => {
  const matches = matchUnitsForLead(lead, units);

  return (
    <section className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
      <header className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2">
        <Sparkles className="w-5 h-5 text-[var(--wc-red)]" />
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Instant Tenant-to-Unit Smart Matcher ({matches.length} Matches)
        </h2>
      </header>
      <div className="space-y-2">
        {matches.map(u => (
          <div
            key={u.id}
            className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between text-xs"
          >
            <span className="font-semibold">
              {u.bedrooms}BR · {u.cluster}
            </span>
            <span className="text-[var(--wc-red)] font-bold">
              AED {u.rentAed.toLocaleString('en-AE')} ({u.cheques} chq)
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default SmartTenantMatcherView;
