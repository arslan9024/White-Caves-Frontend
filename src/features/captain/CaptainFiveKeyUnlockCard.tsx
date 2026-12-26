import React, { useState } from 'react';
import { KeyRound, Phone, MessageCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import { WHATSAPP_WA_ME_BASE_URL } from './captain.constants';
import {
  claimCaptainLead,
  updateCaptainLeadAvailability,
  verifyFiveKeyUnlock,
} from './captain.api';
import type {
  CaptainLeadAvailability,
  CaptainMarketSegment,
  FiveKeyUnlockResponse,
} from './captain.types';

interface CaptainFiveKeyUnlockCardProps {
  activeLeadId?: string;
  onWarmLeadConverted?: () => void;
}

export const CaptainFiveKeyUnlockCard: React.FC<CaptainFiveKeyUnlockCardProps> = ({
  activeLeadId,
  onWarmLeadConverted,
}) => {
  const [dewaPremiseNo, setDewaPremiseNo] = useState('');
  const [unitNumber, setUnitNumber] = useState('');
  const [clusterName, setClusterName] = useState('');
  const [clusterNumber, setClusterNumber] = useState('');
  const [municipalityOrRegNo, setMunicipalityOrRegNo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<FiveKeyUnlockResponse | null>(null);
  const [claimedLeadId, setClaimedLeadId] = useState<string | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [claimStatus, setClaimStatus] = useState<string | null>(null);
  const [availabilityStatus, setAvailabilityStatus] = useState<string | null>(null);
  const [leadType, setLeadType] = useState<'LANDLORD' | 'SELLER'>('LANDLORD');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setClaimedLeadId(null);
    setClaimStatus(null);
    setAvailabilityStatus(null);
    try {
      const res = await verifyFiveKeyUnlock({
        dewaPremiseNo,
        unitNumber,
        clusterName,
        clusterNumber,
        municipalityOrRegNo,
      });
      setResult(res);
    } catch (err) {
      setResult({
        verified: false,
        error: 'REQUEST_FAILED',
        message: err instanceof Error ? err.message : 'Verification failed',
        payload: null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimLead = async () => {
    if (!result?.verified || !result.payload) return;
    setClaiming(true);
    setClaimStatus(null);
    try {
      const p = result.payload;
      const res = await claimCaptainLead({
        propertyId: p.propertyId,
        area: p.area ?? 'Damac Hills 2',
        cluster: p.clusterName ?? clusterName,
        unitNumber: p.unitNumber ?? unitNumber,
        ownerName: p.ownerName ?? 'Verified Owner',
        ownerMobile: p.ownerMobile ?? '',
        dewaPremiseNumber: p.dewaPremiseNumber ?? (dewaPremiseNo || null),
        municipalityNumber: p.municipalityNumber ?? (municipalityOrRegNo || null),
        registrationNumber: p.registrationNumber ?? (municipalityOrRegNo || null),
      });
      if (res.ok && res.data?.id) {
        setClaimedLeadId(res.data.id);
        setClaimStatus(`Lead claimed (${res.data.id}) for Mr. Jerry.`);
        onWarmLeadConverted?.();
      } else {
        setClaimStatus(res.error ?? 'Failed to claim lead.');
      }
    } catch (err) {
      setClaimStatus(err instanceof Error ? err.message : 'Failed to claim lead.');
    } finally {
      setClaiming(false);
    }
  };

  const handleMarkAvailability = async (
    availability: CaptainLeadAvailability,
    marketSegment?: CaptainMarketSegment
  ) => {
    const targetLeadId = claimedLeadId ?? activeLeadId ?? result?.payload?.propertyId;
    if (!targetLeadId) return;
    try {
      const res = await updateCaptainLeadAvailability(targetLeadId, availability, marketSegment);
      setAvailabilityStatus(
        `Marked ${availability} (${res.lead.status})${res.routing.supervisorName ? ` -> Routed to ${res.routing.supervisorName}` : ''}`
      );
      onWarmLeadConverted?.();
    } catch (err) {
      setAvailabilityStatus(err instanceof Error ? err.message : 'Failed to update availability.');
    }
  };

  const ownerMobile = result?.payload?.ownerMobile ?? '';
  const whatsappDigits = ownerMobile.replace(/[^0-9]/g, '');

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <KeyRound className="h-5 w-5 text-red-500" />
        <h2 className="text-lg font-semibold text-slate-900">
          5-Key Inventory Unlocker (DAMAC Hills 2)
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          type="text"
          placeholder="DEWA Premise No"
          value={dewaPremiseNo}
          onChange={e => setDewaPremiseNo(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          required
        />
        <input
          type="text"
          placeholder="Unit Number"
          value={unitNumber}
          onChange={e => setUnitNumber(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          required
        />
        <input
          type="text"
          placeholder="Cluster Name"
          value={clusterName}
          onChange={e => setClusterName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          required
        />
        <input
          type="text"
          placeholder="Cluster Number"
          value={clusterNumber}
          onChange={e => setClusterNumber(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          required
        />
        <input
          type="text"
          placeholder="Municipality / Registration No"
          value={municipalityOrRegNo}
          onChange={e => setMunicipalityOrRegNo(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 sm:col-span-2"
          required
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50 sm:col-span-2"
        >
          {submitting ? 'Verifying 5 Keys...' : 'Verify & Unlock Owner Mobile'}
        </button>
      </form>

      {result && !result.verified && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{result.message ?? 'Verification failed. Ensure all 5 keys match.'}</span>
        </div>
      )}

      {result?.verified && result.payload && (
        <div className="mt-4 space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            <span>Unlocked (+{result.payload.xpAwarded} XP)</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-base font-bold text-slate-900">
              Owner Mobile: {ownerMobile || 'Not on file'}
            </span>
            {ownerMobile && (
              <div className="flex gap-2">
                <a
                  href={`tel:${ownerMobile}`}
                  className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white"
                >
                  <Phone className="h-3.5 w-3.5" /> Call
                </a>
                <a
                  href={`${WHATSAPP_WA_ME_BASE_URL}/${whatsappDigits}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200 pt-3">
            <button
              type="button"
              disabled={claiming || Boolean(claimedLeadId)}
              onClick={() => void handleClaimLead()}
              className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {claimedLeadId
                ? 'Lead Claimed'
                : claiming
                  ? 'Claiming Lead...'
                  : 'Claim Lead (Mr. Jerry)'}
            </button>
            {claimStatus && (
              <span className="text-xs font-medium text-emerald-800">{claimStatus}</span>
            )}
          </div>

          <div className="border-t border-emerald-200 pt-3 space-y-3">
            <div>
              <p className="mb-1.5 text-xs font-medium text-slate-700">Lead Type:</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setLeadType('LANDLORD')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    leadType === 'LANDLORD'
                      ? 'bg-red-500 text-white'
                      : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Landlord (Leasing)
                </button>
                <button
                  type="button"
                  onClick={() => setLeadType('SELLER')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    leadType === 'SELLER'
                      ? 'bg-red-500 text-white'
                      : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Seller (Sales)
                </button>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-slate-700">
                Property Status Update (COLD -&gt; WARM):
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleMarkAvailability('VACANT')}
                  className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-emerald-800 ring-1 ring-emerald-300 hover:bg-emerald-50"
                >
                  Vacant
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkAvailability('AVAILABLE_FOR_RENT', 'LEASING')}
                  className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-slate-900 ring-1 ring-slate-300 hover:bg-slate-50"
                >
                  Available for Rent (Daisy)
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkAvailability('AVAILABLE_FOR_SALE', 'SECONDARY')}
                  className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-slate-900 ring-1 ring-slate-300 hover:bg-slate-50"
                >
                  Available for Sale — Secondary (Deborah L. Jones)
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkAvailability('AVAILABLE_FOR_SALE', 'OFF_PLAN')}
                  className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-slate-900 ring-1 ring-slate-300 hover:bg-slate-50"
                >
                  Available for Sale — Off-Plan (Emma Weston)
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkAvailability('AVAILABLE_IN_FUTURE')}
                  className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-amber-800 ring-1 ring-amber-300 hover:bg-amber-50"
                >
                  Available in Future
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkAvailability('NOT_AVAILABLE')}
                  className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50"
                >
                  Occupied / Not Available
                </button>
              </div>
              {availabilityStatus && (
                <p className="mt-2 text-xs font-medium text-emerald-700">{availabilityStatus}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
