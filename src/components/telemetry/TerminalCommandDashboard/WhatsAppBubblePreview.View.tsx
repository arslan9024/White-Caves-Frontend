import React from 'react';
import { Bell, MessageSquare } from 'lucide-react';

export interface WhatsAppBubblePreviewProps {
  templateText: string;
  clusterName?: string;
  alertsEnabled: boolean;
  onToggleAlerts: () => void;
}

/**
 * Triggers an opt-in Web Audio chime and masked desktop notification for HOT_SELLER replies.
 */
export function notifyHotSellerReply(maskedSender: string, cluster: string): void {
  if (typeof window === 'undefined') return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    }
  } catch {
    // Audio playback blocked by browser autoplay policy
  }

  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('White Caves — HOT_SELLER Reply', {
      body: `${maskedSender} replied in ${cluster}`,
    });
  }
}

export const WhatsAppBubblePreviewView: React.FC<WhatsAppBubblePreviewProps> = ({
  templateText,
  clusterName = 'DAMAC Hills 2',
  alertsEnabled,
  onToggleAlerts,
}) => {
  const preview =
    templateText.replace(/\{\{cluster\}\}/gi, clusterName).trim() ||
    'Hello! Checking availability for your villa in DAMAC Hills 2.';

  return (
    <div className="rounded-lg border border-slate-700/70 bg-slate-900/90 p-3 text-xs text-slate-100">
      <div className="mb-2 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
          <MessageSquare className="h-3.5 w-3.5 text-emerald-400" />
          WhatsApp Mobile Preview
        </span>
        <button
          type="button"
          onClick={onToggleAlerts}
          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition ${
            alertsEnabled
              ? 'bg-red-600/20 text-red-300 border border-red-500/40'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          <Bell className="h-3 w-3" />
          {alertsEnabled ? 'Hot-Reply Alerts ON' : 'Alerts OFF'}
        </button>
      </div>
      <div className="ml-auto max-w-[92%] rounded-xl rounded-tr-none bg-emerald-800/80 px-3 py-2 text-[11px] leading-relaxed text-emerald-50 shadow">
        {preview}
        <div className="mt-1 text-right text-[10px] text-emerald-200/70">13:30 ✓✓</div>
      </div>
    </div>
  );
};
