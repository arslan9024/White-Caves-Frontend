// FILE: src/components/linda/leaves/LindaViewingsLeaf.tsx
import React, { FC } from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';

const UPCOMING_VIEWINGS = [
  { id: 'vw-1', lead: 'Tariq Al-Mansoor', cluster: 'DAMAC Hills 2 — Amargo', slot: 'Today, 16:30', unitMasked: 'Unit ***-42 (Masked)' },
  { id: 'vw-2', lead: 'Elena Rostova', cluster: 'DAMAC Hills 2 — Claret', slot: 'Tomorrow, 11:00', unitMasked: 'Unit ***-19 (Masked)' },
  { id: 'vw-3', lead: 'James Holloway', cluster: 'DAMAC Hills 2 — Juniper', slot: 'Tomorrow, 15:00', unitMasked: 'Unit ***-08 (Masked)' },
];

export const LindaViewingsLeaf: FC = () => (
  <div className="h-full overflow-y-auto bg-[#FFFFFF] p-6" data-testid="linda-viewings-leaf">
    <div className="mb-4 flex items-center justify-between">
      <div>
        <h2 className="text-base font-bold text-[#0F172A]">Viewings Calendar</h2>
        <p className="text-xs text-slate-500">Scheduled DAMAC Hills 2 viewings booked via Linda AI</p>
      </div>
      <span className="rounded-full bg-[#E31E24]/10 px-3 py-1 text-xs font-semibold text-[#E31E24]">
        {UPCOMING_VIEWINGS.length} Upcoming
      </span>
    </div>
    <div className="space-y-3">
      {UPCOMING_VIEWINGS.map(v => (
        <div
          key={v.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4"
        >
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">{v.lead}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-[#E31E24]" />
              <span>{v.cluster} · {v.unitMasked}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#0F172A]">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>{v.slot}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default LindaViewingsLeaf;
