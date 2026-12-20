import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Play, RefreshCw, Send, Ticket } from 'lucide-react';
import { executeApiFetch } from '../../../hooks/api/apiFetchCore.fp';
import {
  FEATURE_BRIDGE_DEPARTMENTS,
  FEATURE_BRIDGE_ENDPOINT,
  FEATURE_TICKET_ACTION_LABELS,
  FEATURE_TICKET_STATUS_CLASSES,
} from './featureBridge.constants';
import {
  buildFeatureTicketPatchUrl,
  extractFeatureBridgeTickets,
  getNextFeatureTicketStatus,
  validateFeatureBridgeForm,
} from './featureBridge.fp';
import type {
  FeatureBridgeCreateResponse,
  FeatureBridgeListResponse,
  ZoeFeatureTicket,
} from './featureBridge.types';

export const AegisFeatureBridgePanel: React.FC = () => {
  const [tickets, setTickets] = useState<readonly ZoeFeatureTicket[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [submittedByZoeId, setSubmittedByZoeId] = useState('zoe-coo-01');
  const [departmentCode, setDepartmentCode] = useState(FEATURE_BRIDGE_DEPARTMENTS[1].code);
  const [bottleneckSummary, setBottleneckSummary] = useState('');
  const [revenueImpactInput, setRevenueImpactInput] = useState('15000');

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await executeApiFetch<FeatureBridgeListResponse>({
        url: FEATURE_BRIDGE_ENDPOINT,
        method: 'GET',
        maxRetries: 0,
      });
      setTickets(extractFeatureBridgeTickets(res));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load feature bridge queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateFeatureBridgeForm(
      submittedByZoeId,
      departmentCode,
      bottleneckSummary,
      revenueImpactInput
    );
    if (!check.ok) {
      setError(check.error);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await executeApiFetch<FeatureBridgeCreateResponse>({
        url: FEATURE_BRIDGE_ENDPOINT,
        method: 'POST',
        body: JSON.stringify(check.payload),
        maxRetries: 0,
      });
      if (res?.data?.ticket) {
        setTickets(prev => [res.data!.ticket!, ...prev]);
        setBottleneckSummary('');
      } else {
        await loadTickets();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit feature bridge ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdvanceStatus = async (ticket: ZoeFeatureTicket) => {
    const nextStatus = getNextFeatureTicketStatus(ticket.status);
    if (!nextStatus) return;

    setUpdatingId(ticket.id);
    setError(null);
    try {
      const res = await executeApiFetch<FeatureBridgeCreateResponse>({
        url: buildFeatureTicketPatchUrl(ticket.id),
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
        maxRetries: 0,
      });
      const updated = res?.data?.ticket;
      if (updated) {
        setTickets(prev => prev.map(item => (item.id === updated.id ? updated : item)));
      } else {
        await loadTickets();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update ticket status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section
      className="rounded-xl bg-slate-900/70 border border-slate-800 p-5 space-y-4"
      data-testid="aegis-feature-bridge-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Ticket size={16} className="text-[#EF4444]" />
          <div>
            <h2 className="text-sm font-extrabold text-white">
              AEG-112 Zoe → AEGIS Feature Bridge
            </h2>
            <p className="text-[11px] text-slate-400">
              One-way business bottleneck intake auto-routed to the accountable AEGIS Director
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadTickets()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw size={11} className={loading ? 'animate-spin' : ''} /> Refresh (
          {tickets.length})
        </button>
      </div>

      <form onSubmit={e => void handleSubmit(e)} className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <input
          type="text"
          aria-label="Zoe operator ID"
          value={submittedByZoeId}
          onChange={e => setSubmittedByZoeId(e.target.value)}
          placeholder="zoe-coo-01"
          className="md:col-span-2 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#EF4444]"
        />
        <select
          aria-label="Department code"
          value={departmentCode}
          onChange={e => setDepartmentCode(e.target.value)}
          className="md:col-span-3 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#EF4444]"
        >
          {FEATURE_BRIDGE_DEPARTMENTS.map(d => (
            <option key={d.code} value={d.code}>
              {d.label}
            </option>
          ))}
        </select>
        <input
          type="text"
          aria-label="Bottleneck summary"
          value={bottleneckSummary}
          onChange={e => setBottleneckSummary(e.target.value)}
          placeholder="Describe business bottleneck (e.g. WhatsApp pairing delay, Ejari sync)..."
          className="md:col-span-4 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#EF4444]"
        />
        <input
          type="number"
          min={0}
          aria-label="Revenue impact AED"
          value={revenueImpactInput}
          onChange={e => setRevenueImpactInput(e.target.value)}
          placeholder="AED impact"
          className="md:col-span-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#EF4444]"
        />
        <button
          type="submit"
          disabled={submitting}
          className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EF4444] hover:bg-red-600 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
        >
          <Send size={12} /> {submitting ? 'Routing…' : 'Submit Ticket'}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300"
        >
          {error}
        </div>
      )}

      {tickets.length === 0 ? (
        <p className="text-xs text-slate-400">
          No bottlenecks queued yet. Submit a Zoe operational bottleneck above to route it to an
          AEGIS Director.
        </p>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {tickets.map(ticket => (
            <div
              key={ticket.id}
              className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-400">{ticket.id}</span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-slate-200">
                    {ticket.departmentCode}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-red-400 font-mono">
                    <ArrowRight size={10} /> {ticket.targetAegisDirectorId}
                  </span>
                </div>
                <p className="text-slate-200 font-medium">{ticket.bottleneckSummary}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-emerald-300">
                  AED {ticket.revenueImpactAed.toLocaleString()}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${FEATURE_TICKET_STATUS_CLASSES[ticket.status]}`}
                >
                  {ticket.status}
                </span>
                {ticket.status !== 'SHIPPED' && (
                  <button
                    type="button"
                    onClick={() => void handleAdvanceStatus(ticket)}
                    disabled={updatingId === ticket.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 hover:bg-[#EF4444] text-[10px] font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {ticket.status === 'QUEUED' ? <Play size={10} /> : <CheckCircle2 size={10} />}
                    {updatingId === ticket.id
                      ? 'Updating…'
                      : FEATURE_TICKET_ACTION_LABELS[ticket.status]}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
