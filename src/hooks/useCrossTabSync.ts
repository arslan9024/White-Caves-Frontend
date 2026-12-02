import { useEffect, useCallback, useRef } from 'react';

export type CrossTabEvent =
  | { type: 'AUTH_SYNC'; authenticated: boolean }
  | { type: 'CAMPAIGN_LOCK'; campaignId: string; locked: boolean }
  | { type: 'CONTEXT_TRIAD_SYNC'; theme?: string; language?: string; currency?: string };

const CHANNEL_NAME = 'white-caves-aegis-sync';

/**
 * Synchronizes auth state, active campaign locks, and Context Triad across browser tabs.
 */
export function useCrossTabSync(onEvent: (event: CrossTabEvent) => void): {
  broadcast: (event: CrossTabEvent) => void;
} {
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
      return undefined;
    }
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current = channel;
    channel.onmessage = (msg: MessageEvent<CrossTabEvent>) => {
      if (msg.data && typeof msg.data === 'object' && 'type' in msg.data) {
        onEvent(msg.data);
      }
    };
    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [onEvent]);

  const broadcast = useCallback((event: CrossTabEvent) => {
    channelRef.current?.postMessage(event);
  }, []);

  return { broadcast };
}
