import { useState, useCallback, useEffect } from 'react';
import { authFetch } from '../../utils/authFetch';

const BOT_MUTE_DURATION_MS = 30 * 60 * 1000; // 30 minutes

export interface BotMuteState {
  mutedUntil: number | null;
  isMuted: boolean;
  remainingMinutes: number;
}

export function useInbox3Socket(threadId: string | null) {
  const [mutedUntilMap, setMutedUntilMap] = useState<Record<string, number>>({});
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const activateManualReplyMute = useCallback((targetThreadId: string) => {
    setMutedUntilMap(prev => ({
      ...prev,
      [targetThreadId]: Date.now() + BOT_MUTE_DURATION_MS,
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
    const res = await authFetch('/api/linda/inbound/route-viewing', {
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
    activateManualReplyMute,
    resumeBot,
    promoteToHotAndRouteMaster,
  };
}
