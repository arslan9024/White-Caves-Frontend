import React, { useState } from 'react';
import { Lock, MessageSquare, QrCode, ShieldAlert, Send, Wifi } from 'lucide-react';
import {
  formatTakeoverCountdown,
  isThreadIsolatedFromLinda,
  LINDA_SLASH_COMMANDS,
  type LindaThread,
} from './LindaCommandCenter.logic';
import { LindaSessionQrPanel } from './LindaSessionQrPanel';
import { NinaVoiceControls } from '../NinaWhatsAppBotCRM/NinaVoiceControls';

export interface LindaCommandCenterViewProps {
  threads: LindaThread[];
  deviceStatus?: 'Connected' | 'Reconnecting' | 'Token Expiring';
  onSendReply?: (threadId: string, text: string) => void;
  onToggleTakeover?: (threadId: string) => void;
}

export const LindaCommandCenterView: React.FC<LindaCommandCenterViewProps> = ({
  threads,
  deviceStatus = 'Connected',
  onSendReply,
  onToggleTakeover,
}) => {
  const [selectedId, setSelectedId] = useState<string>(threads[0]?.id ?? '');
  const [draft, setDraft] = useState('');
  const [liveStatus, setLiveStatus] = useState<'Connected' | 'Reconnecting' | 'Token Expiring'>(
    deviceStatus
  );
  const [showQrPanel, setShowQrPanel] = useState(deviceStatus !== 'Connected');
  const active = threads.find(t => t.id === selectedId) ?? threads[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 h-[640px] rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      {/* Left: Searchable Conversation List */}
      <aside className="lg:col-span-4 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-y-auto">
        <div className="p-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
          <span className="font-semibold text-sm text-[var(--text-primary)]">Linda WhatsApp</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="linda-toggle-qr-panel-btn"
              onClick={() => setShowQrPanel(prev => !prev)}
              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-[#0F172A] text-white hover:bg-slate-800 cursor-pointer"
              title="Show Live QR & Restart Linda Session"
            >
              <QrCode className="w-3 h-3" /> QR / Session
            </button>
            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600">
              <Wifi className="w-3 h-3" /> {liveStatus}
            </span>
          </div>
        </div>
        {showQrPanel && <LindaSessionQrPanel onStatusChange={setLiveStatus} />}
        <div className="p-2 border-b border-[var(--border-subtle)]">
          <NinaVoiceControls />
        </div>
        {threads.map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedId(t.id)}
            className={`w-full text-left p-3 border-b border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] ${
              active?.id === t.id ? 'bg-[var(--wc-red-soft)]' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-sm text-[var(--text-primary)]">
                {t.contactName}
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                {t.lang}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] truncate mt-1">{t.lastMessage}</p>
            {isThreadIsolatedFromLinda(t) && (
              <span className="mt-1 inline-block text-[10px] font-semibold text-amber-600">
                Imran Campaign (Linda Auto-Reply Off)
              </span>
            )}
          </button>
        ))}
      </aside>

      {/* Right: Live Message Thread */}
      <main className="lg:col-span-8 flex flex-col justify-between bg-[var(--bg-canvas)]">
        {active ? (
          <>
            <div className="p-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <div>
                <div className="font-semibold text-sm text-[var(--text-primary)]">
                  {active.contactName}
                </div>
                <div className="text-xs text-[var(--text-muted)]" dir="ltr">
                  {active.phone} {active.cluster ? `· ${active.cluster}` : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleTakeover?.(active.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--wc-red)] text-white"
              >
                <Lock className="w-3.5 h-3.5" />
                {active.takeoverActive
                  ? `Takeover ${formatTakeoverCountdown(active.takeoverRemainingSec)}`
                  : 'Take Over Chat'}
              </button>
            </div>

            {active.takeoverActive && (
              <div className="px-3 py-2 bg-amber-500/10 border-b border-amber-500/30 text-xs text-amber-700 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4" />
                30-Minute Human Takeover Lock Active — Linda AI paused for{' '}
                {formatTakeoverCountdown(active.takeoverRemainingSec)}
              </div>
            )}

            <div className="flex-1 p-4 overflow-y-auto text-sm text-[var(--text-secondary)]">
              <div className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] max-w-md">
                {active.lastMessage}
              </div>
            </div>

            <div className="p-3 border-t border-[var(--border-subtle)] space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {LINDA_SLASH_COMMANDS.map(s => (
                  <button
                    key={s.cmd}
                    type="button"
                    onClick={() => setDraft(d => `${d} ${s.cmd}`.trim())}
                    className="text-[11px] px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--wc-red)]"
                  >
                    {s.cmd}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  placeholder="Type a message or /command..."
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!draft.trim()) return;
                    onSendReply?.(active.id, draft);
                    setDraft('');
                  }}
                  className="px-4 py-2 rounded-lg bg-[var(--wc-red)] text-white text-sm font-semibold inline-flex items-center gap-1"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-[var(--text-muted)]">
            <MessageSquare className="w-4 h-4 mr-2" /> Select a WhatsApp conversation
          </div>
        )}
      </main>
    </div>
  );
};

export default LindaCommandCenterView;
