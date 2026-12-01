import React from 'react';
import { MapPin, Clock } from 'lucide-react';

export interface FieldViewingStop {
  id: string;
  timeLabel: string;
  cluster: string;
  unitLabel: string;
  leadName: string;
  lat: number;
  lng: number;
}

export function FieldRouteSchedule({ stops }: { stops: FieldViewingStop[] }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-bold text-slate-900">
        Today&apos;s Field Route &amp; Viewing Schedule
      </h2>
      <div className="mt-4 space-y-3">
        {stops.map(stop => (
          <div
            key={stop.id}
            className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3"
          >
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
                <Clock className="h-3.5 w-3.5" />
                {stop.timeLabel}
              </div>
              <div className="mt-0.5 text-sm font-semibold text-slate-900">
                {stop.unitLabel} — {stop.cluster}
              </div>
              <div className="text-xs text-slate-500">Client: {stop.leadName}</div>
            </div>
            <a
              href={`https://maps.google.com/?q=${stop.lat},${stop.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              <MapPin className="h-3.5 w-3.5 text-red-600" />
              Cluster Map
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
