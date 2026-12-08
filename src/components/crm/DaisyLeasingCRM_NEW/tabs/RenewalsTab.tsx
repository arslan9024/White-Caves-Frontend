import React, { useEffect, useState } from 'react';
import { RenewalRecord } from '../data/leasing';
import { RenewalCardItem } from './RenewalCardItem';

interface Dh2RenewalQueueItem {
  leadId: string;
  name: string;
  stage: string;
  daysUntilExpiry?: number | null;
}

interface RenewalsTabProps {
  renewals: RenewalRecord[];
  onSendNotice?: (id: number) => void;
  onMarkAccepted?: (id: number) => void;
  onMarkRejected?: (id: number) => void;
}

const RenewalsTab: React.FC<RenewalsTabProps> = ({
  renewals,
  onSendNotice,
  onMarkAccepted,
  onMarkRejected,
}) => {
  const [localRenewals, setLocalRenewals] = useState<RenewalRecord[]>(renewals);
  const [dh2Queue, setDh2Queue] = useState<Dh2RenewalQueueItem[]>([]);
  const [syncingSheets, setSyncingSheets] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const fetchDh2Renewals = async () => {
    try {
      const res = await fetch('/api/leads/dh2-renewals');
      if (!res.ok) return;
      const json = (await res.json()) as { data?: { items?: Dh2RenewalQueueItem[] } };
      if (Array.isArray(json.data?.items)) setDh2Queue(json.data.items);
    } catch {
      // Non-fatal in offline/test mode
    }
  };

  useEffect(() => {
    void fetchDh2Renewals();
  }, []);

  const handleSyncSheets = async () => {
    setSyncingSheets(true);
    setSyncMessage(null);
    try {
      const res = await fetch('/api/leads/sync/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      const json = (await res.json()) as { success?: boolean; message?: string };
      setSyncMessage(json.success ? 'Sheets synced' : (json.message ?? 'Sync failed'));
      await fetchDh2Renewals();
    } catch {
      setSyncMessage('Sheets sync unavailable');
    } finally {
      setSyncingSheets(false);
    }
  };

  const dueThisMonth = localRenewals.filter(r => r.daysUntilExpiry <= 30).length;
  const noticeSent = localRenewals.filter(r => r.noticeSent).length;
  const confirmed = localRenewals.filter(r => r.tenantResponse === 'accepted').length;
  const rejected = localRenewals.filter(r => r.tenantResponse === 'rejected').length;
  const negotiating = localRenewals.filter(r => r.tenantResponse === 'negotiating').length;

  const handleSendNotice = (id: number) => {
    setLocalRenewals(prev => prev.map(r => (r.id === id ? { ...r, noticeSent: true } : r)));
    onSendNotice?.(id);
  };
  const handleAccept = (id: number) => {
    setLocalRenewals(prev =>
      prev.map(r => (r.id === id ? { ...r, tenantResponse: 'accepted' } : r))
    );
    onMarkAccepted?.(id);
  };
  const handleReject = (id: number) => {
    setLocalRenewals(prev =>
      prev.map(r => (r.id === id ? { ...r, tenantResponse: 'rejected' } : r))
    );
    onMarkRejected?.(id);
  };

  return (
    <div className="renewals-view">
      <div className="view-header">
        <div>
          <h3 className="m-0 text-slate-100">Lease Renewals</h3>
          <p className="mt-1 mb-0 text-xs text-slate-400">
            Manage upcoming lease renewals and tenant responses · Chelsea Johnson (SUP-05-2-01-2)
            DH2 Queue: {dh2Queue.length}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {syncMessage && <span className="text-xs text-teal-400">{syncMessage}</span>}
          <button
            type="button"
            onClick={handleSyncSheets}
            disabled={syncingSheets}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-teal-500/20 text-teal-300 border border-teal-500/30 hover:bg-teal-500/30 disabled:opacity-50"
          >
            {syncingSheets ? 'Syncing…' : 'Sync Sheets'}
          </button>
        </div>
      </div>

      <div className="renewal-summary mb-6">
        <div className="renewal-stat">
          <span className="value text-red-500">{dueThisMonth}</span>
          <span className="label">Due in 30 Days</span>
        </div>
        <div className="renewal-stat">
          <span className="value text-teal-500">{noticeSent}</span>
          <span className="label">Notices Sent</span>
        </div>
        <div className="renewal-stat">
          <span className="value text-emerald-500">{confirmed}</span>
          <span className="label">Accepted</span>
        </div>
        <div className="renewal-stat">
          <span className="value text-blue-400">{negotiating}</span>
          <span className="label">Negotiating</span>
        </div>
        <div className="renewal-stat">
          <span className="value text-red-500">{rejected}</span>
          <span className="label">Rejected</span>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {localRenewals.map(renewal => (
          <RenewalCardItem
            key={renewal.id}
            renewal={renewal}
            onSendNotice={handleSendNotice}
            onAccept={handleAccept}
            onReject={handleReject}
          />
        ))}
      </div>

      <div className="mt-6 px-4 py-3.5 bg-teal-500/10 border border-teal-500/20 rounded-xl text-[13px] text-slate-400">
        📊 <strong className="text-teal-500">Occupancy Forecast:</strong>{' '}
        {localRenewals.filter(r => r.tenantResponse === 'accepted').length} renewals confirmed ·{' '}
        {localRenewals.filter(r => r.tenantResponse === 'rejected').length} units may become vacant
        · Monitor market rates for competitive pricing.
      </div>
    </div>
  );
};

export default RenewalsTab;
