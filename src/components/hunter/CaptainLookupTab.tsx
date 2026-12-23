import React from 'react';
import { Phone, Mail, Search, UserPlus, Building2 } from 'lucide-react';
import { CAPTAIN_AREAS } from './captainPortal.constants';
import type { CaptainLookupForm, CaptainOwnerDetails } from './captainPortal.types';

interface CaptainLookupTabProps {
  form: CaptainLookupForm;
  isSearching: boolean;
  lookupError: string | null;
  ownerResult: CaptainOwnerDetails | null;
  onFieldChange: <K extends keyof CaptainLookupForm>(field: K, value: CaptainLookupForm[K]) => void;
  onSearch: () => void;
  onClaimLead: () => void;
}

export const CaptainLookupTab: React.FC<CaptainLookupTabProps> = ({
  form,
  isSearching,
  lookupError,
  ownerResult,
  onFieldChange,
  onSearch,
  onClaimLead,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Building2 className="w-5 h-5 text-red-500" />
          <h2 className="text-lg font-semibold text-slate-900">Property &amp; Owner Lookup</h2>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Area</label>
            <select
              value={form.area}
              onChange={e => onFieldChange('area', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-red-500 focus:outline-none"
            >
              {CAPTAIN_AREAS.map(area => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Cluster</label>
              <input
                type="text"
                value={form.cluster}
                onChange={e => onFieldChange('cluster', e.target.value)}
                placeholder="e.g. Camelia, Aquilegia"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Unit Number</label>
              <input
                type="text"
                value={form.unitNumber}
                onChange={e => onFieldChange('unitNumber', e.target.value)}
                placeholder="e.g. V-104"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-red-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                DEWA Premise #
              </label>
              <input
                type="text"
                value={form.dewaPremiseNumber}
                onChange={e => onFieldChange('dewaPremiseNumber', e.target.value)}
                placeholder="DEWA Premise"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Municipality #
              </label>
              <input
                type="text"
                value={form.municipalityNumber}
                onChange={e => onFieldChange('municipalityNumber', e.target.value)}
                placeholder="Municipality No."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-red-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Registration #
              </label>
              <input
                type="text"
                value={form.registrationNumber}
                onChange={e => onFieldChange('registrationNumber', e.target.value)}
                placeholder="Registration No."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-red-500 focus:outline-none"
              />
            </div>
          </div>

          {lookupError && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {lookupError}
            </p>
          )}

          <button
            type="button"
            onClick={onSearch}
            disabled={isSearching}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <Search className="w-4 h-4" />
            {isSearching ? 'Searching Owner...' : 'Find Property Owner'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
        {ownerResult ? (
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-red-500">
                Matched Owner Details
              </span>
              <h3 className="text-xl font-bold text-slate-900 mt-1">{ownerResult.ownerName}</h3>
              <p className="text-sm text-slate-500">
                {ownerResult.area} • {ownerResult.cluster} • Unit {ownerResult.unitNumber}
              </p>
            </div>

            <div className="space-y-2 text-sm text-slate-700">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>{ownerResult.ownerMobile ?? 'No mobile on file'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <span>{ownerResult.ownerEmail ?? 'No email on file'}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClaimLead}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
            >
              <UserPlus className="w-4 h-4" />
              Claim / Assign Lead to Me
            </button>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-400 text-sm">
            Enter Damac Hills 2 property identifiers to view owner contact details and claim the
            lead.
          </div>
        )}
      </div>
    </div>
  );
};
