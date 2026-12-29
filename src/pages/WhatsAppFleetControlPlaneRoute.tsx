import React from 'react';
import { WhatsAppFleetPage } from './WhatsAppFleetPage';
import { authFetch } from '../utils/authFetch';
import type { PoolAccountSummary } from '../hooks/whatsapp/useWhatsAppFleet';

const fetchControlPlaneFleet = async (): Promise<PoolAccountSummary[]> => {
  const res = await authFetch('/api/whatsapp/fleet/health');
  if (!res.ok) return [];
  const data = await res.json();
  const sims = Array.isArray(data?.data?.sims) ? data.data.sims : [];
  return sims.map((s: Record<string, unknown>) => ({
    phoneDigits: String(s.phoneDigits ?? ''),
    maskedE164: String(s.maskedPhone ?? s.phoneDigits ?? ''),
    status: String(s.status ?? 'DISCONNECTED'),
    isPaused: Boolean(s.isPaused),
    consecutiveProbeFailures: Number(s.consecutiveErrors ?? 0),
    lastSnapshotAtMs: null,
  }));
};

const postControlPlaneSimAction = (phoneDigits: string, action: 'pause' | 'reconnect') => {
  void authFetch(`/api/whatsapp/fleet/${encodeURIComponent(phoneDigits)}/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
};

export const WhatsAppFleetControlPlaneRoute: React.FC = () => (
  <WhatsAppFleetPage
    socketUrl=""
    subscribeSocketAuthToken={cb => {
      cb(null);
      return () => {};
    }}
    fetchFleetFn={fetchControlPlaneFleet}
    onPauseSession={phoneDigits => postControlPlaneSimAction(phoneDigits, 'pause')}
    onResumeSession={phoneDigits => postControlPlaneSimAction(phoneDigits, 'reconnect')}
  />
);
