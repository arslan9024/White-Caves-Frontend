import React, { useState } from 'react';
import { ShieldCheck, Lock, Unlock, MessageCircle, AlertTriangle, Award } from 'lucide-react';

interface UnlockPayload {
  propertyId: string;
  ownerName: string | null;
  ownerMobile: string | null;
  occupancyStatus: string | null;
  compliancePointsAwarded: number;
}

interface VerifyUnlockApiResponse {
  verified: boolean;
  error?: string;
  failedFields?: string[];
  tier?: string;
  dailyQuotaRemaining?: number;
  complianceScore?: number;
  payload?: UnlockPayload | null;
}

export const HunterFourKeyUnlockCard: React.FC = () => {
  const [dewaPremiseNo, setDewaPremiseNo] = useState('');
  const [unitNumber, setUnitNumber] = useState('');
  const [clusterName, setClusterName] = useState('');
  const [clusterNumber, setClusterNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifyUnlockApiResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const res = await fetch('/api/hunter/verify-unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          dewaPremiseNo,
          unitNumber,
          clusterName,
          clusterNumber,
        }),
      });
      const data: VerifyUnlockApiResponse = await res.json();
      setResult(data);
      if (!res.ok || !data.verified) {
        setErrorMsg(data.error ?? 'Verification failed. Check all 4 field keys.');
      }
    } catch {
      setErrorMsg('Network error while verifying 4-key property unlock.');
    } finally {
      setLoading(false);
    }
  };

  const whatsappHref = result?.payload?.ownerMobile
    ? `https://wa.me/${result.payload.ownerMobile.replace(/[^0-9]/g, '')}`
    : undefined;

  return (
    <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-red-500" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">AEG-047 4-Key Property Unlock</h2>
            <p className="text-xs text-slate-500">
              Proof-of-Field Protocol • Exact 4-key match required
            </p>
          </div>
        </div>
        {result?.tier && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
            <Award className="w-3.5 h-3.5 text-red-500" />
            {result.tier}
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            DEWA Premise Number
          </label>
          <input
            type="text"
            required
            value={dewaPremiseNo}
            onChange={e => setDewaPremiseNo(e.target.value)}
            placeholder="e.g. 123456789"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Unit Number</label>
          <input
            type="text"
            required
            value={unitNumber}
            onChange={e => setUnitNumber(e.target.value)}
            placeholder="e.g. 142 or 303A"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Cluster Name</label>
          <input
            type="text"
            required
            value={clusterName}
            onChange={e => setClusterName(e.target.value)}
            placeholder="e.g. Primrose"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Cluster Number</label>
          <input
            type="text"
            required
            value={clusterNumber}
            onChange={e => setClusterNumber(e.target.value)}
            placeholder="e.g. 12"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {loading ? <Lock className="w-4 h-4 animate-pulse" /> : <Unlock className="w-4 h-4" />}
            {loading ? 'Verifying 4-Key Match...' : 'Verify & Unlock Owner Contact'}
          </button>
        </div>
      </form>

      {errorMsg && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {result?.verified && result.payload && (
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Verified Owner Contact
            </span>
            <span className="text-xs font-medium text-slate-700">
              +{result.payload.compliancePointsAwarded} Compliance Pts
              {typeof result.dailyQuotaRemaining === 'number' &&
                ` • ${result.dailyQuotaRemaining} unlocks left today`}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">Owner Name</span>
              <span className="font-medium text-slate-900">
                {result.payload.ownerName ?? 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Owner Mobile</span>
              <span className="font-medium text-slate-900">
                {result.payload.ownerMobile ?? 'N/A'}
              </span>
            </div>
          </div>

          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg"
            >
              <MessageCircle className="w-4 h-4" />
              1-Click WhatsApp Outreach
            </a>
          )}
        </div>
      )}
    </div>
  );
};

export default HunterFourKeyUnlockCard;
