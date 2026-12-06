// FILE: src/components/linda/leaves/LindaAnalyticsLeaf.tsx
import React, { FC } from 'react';
import { BarChart3 } from 'lucide-react';

const METRICS = [
  { label: 'Median First Response', value: '1.8s' },
  { label: 'Auto-Pilot Resolution', value: '78%' },
  { label: 'Viewings Booked (7d)', value: '34' },
];

export const LindaAnalyticsLeaf: FC = () => (
  <div className="h-full overflow-y-auto bg-[#FFFFFF] p-6" data-testid="linda-analytics-leaf">
    <div className="mb-4 flex items-center gap-2">
      <BarChart3 className="h-4 w-4 text-[#E31E24]" />
      <h2 className="text-base font-bold text-[#0F172A]">Linda Analytics</h2>
    </div>
    <div className="grid gap-4 md:grid-cols-3">
      {METRICS.map(m => (
        <div key={m.label} className="rounded-lg border border-slate-200 p-4">
          <p className="text-xs text-slate-500">{m.label}</p>
          <p className="mt-1 text-2xl font-bold text-[#0F172A]">{m.value}</p>
        </div>
      ))}
    </div>
  </div>
);

export default LindaAnalyticsLeaf;
