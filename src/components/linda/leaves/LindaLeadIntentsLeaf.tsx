// FILE: src/components/linda/leaves/LindaLeadIntentsLeaf.tsx
import React, { FC } from 'react';
import { Target } from 'lucide-react';

const LEAD_INTENTS = [
  { id: 'int-1', intent: '3BR Townhouse Lease (4 Cheques)', confidence: '94%', count: 18 },
  { id: 'int-2', intent: '4BR Villa Viewing Request', confidence: '89%', count: 11 },
  { id: 'int-3', intent: 'Ejari & PDC Schedule Inquiry', confidence: '97%', count: 24 },
];

export const LindaLeadIntentsLeaf: FC = () => (
  <div className="h-full overflow-y-auto bg-[#FFFFFF] p-6" data-testid="linda-lead-intents-leaf">
    <h2 className="text-base font-bold text-[#0F172A]">Lead Intents</h2>
    <p className="mb-4 text-xs text-slate-500">Classified WhatsApp buyer &amp; tenant intents</p>
    <div className="grid gap-3 md:grid-cols-3">
      {LEAD_INTENTS.map(item => (
        <div key={item.id} className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <Target className="h-4 w-4 text-[#E31E24]" />
            <span className="text-xs font-bold text-emerald-600">{item.confidence}</span>
          </div>
          <p className="mt-2 text-sm font-semibold text-[#0F172A]">{item.intent}</p>
          <p className="mt-1 text-xs text-slate-500">{item.count} active threads</p>
        </div>
      ))}
    </div>
  </div>
);

export default LindaLeadIntentsLeaf;
