// FILE: src/components/linda/leaves/LindaGuardrailsLeaf.tsx
import React, { FC } from 'react';
import { ShieldAlert } from 'lucide-react';

const GUARDRAILS = [
  { id: 'gr-1', rule: 'AEG-043-P Privacy Masking', status: 'Enforced', desc: 'Masks unit numbers, plot numbers, DEWA IDs, and owner contacts.' },
  { id: 'gr-2', rule: 'RERA / DLD Compliance Gate', status: 'Enforced', desc: 'Requires verified Trakheesi permit before quoting lease terms.' },
  { id: 'gr-3', rule: 'Human Takeover Escalation', status: 'Active', desc: 'Auto-pauses bot when negative sentiment or legal dispute is detected.' },
];

export const LindaGuardrailsLeaf: FC = () => (
  <div className="h-full overflow-y-auto bg-[#FFFFFF] p-6" data-testid="linda-guardrails-leaf">
    <h2 className="text-base font-bold text-[#0F172A]">Linda Guardrails</h2>
    <p className="mb-4 text-xs text-slate-500">Runtime safety, privacy, and statutory compliance rules</p>
    <div className="space-y-3">
      {GUARDRAILS.map(g => (
        <div key={g.id} className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-4 w-4 text-[#E31E24]" />
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">{g.rule}</p>
              <p className="mt-0.5 text-xs text-slate-500">{g.desc}</p>
            </div>
          </div>
          <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
            {g.status}
          </span>
        </div>
      ))}
    </div>
  </div>
);

export default LindaGuardrailsLeaf;
