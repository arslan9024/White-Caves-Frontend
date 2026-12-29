import { useState, useCallback, useEffect } from 'react';
import { authFetch } from '../../utils/authFetch';
import type { LeadHeatTier } from './inbox3ThreadMeta.fp';
import { INBOX3_ENDPOINTS, INBOX3_TIMING } from './inbox3.constants';

interface BotMuteState {
  mutedUntil: number | null;
  isMuted: boolean;
  remainingMinutes: number;
}

export interface LeadTierUpdatedPayload {
  leadId: string;
  previousTier: LeadHeatTier | string;
  newTier: LeadHeatTier | string;
}

export interface LindaAckPayload {
  messageId: string;
  ack: number;
}

export interface LindaPairingResetPayload {
  phoneDigits?: string;
  phone?: string;
}

export function useInbox3Socket(threadId: string | null) {
  const [mutedUntilMap, setMutedUntilMap] = useState<Record<string, number>>({});
  const [leadTierOverrides, setLeadTierOverrides] = useState<Record<string, LeadHeatTier>>({});
  const [ackOverrides, setAckOverrides] = useState<Record<string, number>>({});
  const [disconnectedSims, setDisconnectedSims] = useState<string[]>([]);
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), INBOX3_TIMING.SOCKET_CLOCK_TICK_MS);
    return () => clearInterval(timer);
  }, []);

  const handleLeadTierUpdated = useCallback((payload: LeadTierUpdatedPayload) => {
    if (!payload?.leadId || !payload?.newTier) return;
    const normalized = String(payload.newTier).toUpperCase() as LeadHeatTier;
    setLeadTierOverrides(prev => ({
      ...prev,
      [payload.leadId]: normalized,
    }));
  }, []);

  const handleAck = useCallback((payload: LindaAckPayload) => {
    if (!payload?.messageId || typeof payload.ack !== 'number') return;
    setAckOverrides(prev => ({
      ...prev,
      [payload.messageId]: Math.max(prev[payload.messageId] ?? 0, payload.ack),
    }));
  }, []);

  const handlePairingReset = useCallback((payload: LindaPairingResetPayload) => {
    const key = payload?.phoneDigits || payload?.phone;
    if (!key) return;
    setDisconnectedSims(prev => (prev.includes(key) ? prev : [...prev, key]));
  }, []);

  const handleSessionReady = useCallback((payload: LindaPairingResetPayload) => {
    const keys = [payload?.phoneDigits, payload?.phone].filter(Boolean) as string[];
    if (keys.length === 0) return;
    setDisconnectedSims(prev => prev.filter(item => !keys.includes(item)));
  }, []);

  useEffect(() => {
    const onTier = (e: Event) =>
      handleLeadTierUpdated((e as CustomEvent<LeadTierUpdatedPayload>).detail);
    const onAck = (e: Event) => handleAck((e as CustomEvent<LindaAckPayload>).detail);
    const onReset = (e: Event) =>
      handlePairingReset((e as CustomEvent<LindaPairingResetPayload>).detail);
    const onReady = (e: Event) =>
      handleSessionReady((e as CustomEvent<LindaPairingResetPayload>).detail);

    window.addEventListener('linda:lead-tier-updated', onTier);
    window.addEventListener('linda:ack', onAck);
    window.addEventListener('linda:pairing-reset', onReset);
    window.addEventListener('linda:session-ready', onReady);
    return () => {
      window.removeEventListener('linda:lead-tier-updated', onTier);
      window.removeEventListener('linda:ack', onAck);
      window.removeEventListener('linda:pairing-reset', onReset);
      window.removeEventListener('linda:session-ready', onReady);
    };
  }, [handleLeadTierUpdated, handleAck, handlePairingReset, handleSessionReady]);

  const activateManualReplyMute = useCallback((targetThreadId: string) => {
    setMutedUntilMap(prev => ({
      ...prev,
      [targetThreadId]: Date.now() + INBOX3_TIMING.BOT_MUTE_DURATION_MS,
    }));
  }, []);

  const resumeBot = useCallback((targetThreadId: string) => {
    setMutedUntilMap(prev => {
      const next = { ...prev };
      delete next[targetThreadId];
      return next;
    });
  }, []);

  const promoteToHotAndRouteMaster = useCallback(async (targetThreadId: string, phone: string) => {
    const res = await authFetch(INBOX3_ENDPOINTS.LINDA_ROUTE_VIEWING, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        threadId: targetThreadId,
        phone,
        heatTier: 'HOT',
        routeToMaster: true,
      }),
    });
    return res.ok;
  }, []);

  const currentMutedUntil = threadId ? (mutedUntilMap[threadId] ?? null) : null;
  const isMuted = Boolean(currentMutedUntil && currentMutedUntil > now);
  const remainingMinutes =
    isMuted && currentMutedUntil ? Math.max(1, Math.ceil((currentMutedUntil - now) / 60_000)) : 0;

  return {
    botMuteState: {
      mutedUntil: currentMutedUntil,
      isMuted,
      remainingMinutes,
    } satisfies BotMuteState,
    leadTierOverrides,
    ackOverrides,
    disconnectedSims,
    handleLeadTierUpdated,
    handleAck,
    handlePairingReset,
    handleSessionReady,
    activateManualReplyMute,
    resumeBot,
    promoteToHotAndRouteMaster,
  };
}
