import React from 'react';
import { CheckCheck, MapPin, BarChart2, ShieldCheck, Tag } from 'lucide-react';
import type { WhatsAppCapabilityTelemetryProps } from './capabilityTelemetry.types';

export const WhatsAppCapabilityTelemetryPanel: React.FC<WhatsAppCapabilityTelemetryProps> =
  React.memo(
    ({
      wwebVersion,
      threeWayVerified,
      ackLevel = 'ACK_READ',
      businessLabels = [],
      pollReady = true,
      locationPinReady = true,
    }) => (
      <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            WWeb: {wwebVersion ?? 'pending'} | 3-Way: {threeWayVerified ? 'VERIFIED' : 'SYNCING'}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <CheckCheck className="h-3.5 w-3.5 text-sky-500" />
            {ackLevel}
          </span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {pollReady && (
            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-600 dark:text-emerald-400">
              <BarChart2 className="h-3 w-3" /> Poll Composer
            </span>
          )}
          {locationPinReady && (
            <span className="inline-flex items-center gap-1 rounded bg-sky-500/10 px-2 py-0.5 text-sky-600 dark:text-sky-400">
              <MapPin className="h-3 w-3" /> DH2 Pin Drop
            </span>
          )}
          {businessLabels.map(label => (
            <span
              key={label}
              className="inline-flex items-center gap-1 rounded bg-slate-200/70 px-2 py-0.5 dark:bg-slate-800"
            >
              <Tag className="h-3 w-3" /> {label}
            </span>
          ))}
        </div>
      </div>
    )
  );

WhatsAppCapabilityTelemetryPanel.displayName = 'WhatsAppCapabilityTelemetryPanel';
