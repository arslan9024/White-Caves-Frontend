import React from 'react';
import { Phone, Mail } from 'lucide-react';
import { CAPTAIN_STATUS_OPTIONS } from './captainPortal.constants';
import { getLeadStatusBadgeClass } from './captainPortal.fp';
import type { CaptainLeadItem, CaptainLeadStatus } from './captainPortal.types';

interface CaptainLeadsTabProps {
  leads: readonly CaptainLeadItem[];
  onUpdateStatus: (leadId: string, status: CaptainLeadStatus) => void;
}

export const CaptainLeadsTab: React.FC<CaptainLeadsTabProps> = ({ leads, onUpdateStatus }) => {
  if (leads.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
        No claimed leads yet. Use &ldquo;Lookup &amp; Intake&rdquo; to find an owner and claim a
        lead.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {leads.map(lead => (
        <div
          key={lead.id}
          className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-sm"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">{lead.ownerName}</h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getLeadStatusBadgeClass(lead.status)}`}
              >
                {lead.status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-sm text-slate-600">
              {lead.area} • {lead.cluster} • Unit {lead.unitNumber}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
              {lead.ownerMobile && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> {lead.ownerMobile}
                </span>
              )}
              {lead.ownerEmail && (
                <span className="inline-flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> {lead.ownerEmail}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600">Status:</label>
            <select
              value={lead.status}
              onChange={e => onUpdateStatus(lead.id, e.target.value as CaptainLeadStatus)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-red-500 focus:outline-none"
            >
              {CAPTAIN_STATUS_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      ))}
    </div>
  );
};
