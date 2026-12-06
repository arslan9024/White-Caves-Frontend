import React, { memo, useState } from 'react';
import {
  Bot,
  Check,
  Edit3,
  PanelRightOpen,
  Send,
  ShieldAlert,
  UserCheck,
  Wifi,
  WifiOff,
  ArrowLeft,
} from 'lucide-react';
import type { LindaControlMode, LindaThread } from '../../services/lindaSocket.service';

export interface LindaChatCanvasProps {
  thread: LindaThread | null;
  socketConnected: boolean;
  onToggleControlMode: (threadId: string, mode: LindaControlMode) => void;
  onApproveDraft: (threadId: string, messageId: string, editedText?: string) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onOpenDrawer: () => void;
  onBackMobile?: () => void;
}

export const LindaChatCanvas: React.FC<LindaChatCanvasProps> = memo(
  ({
    thread,
    socketConnected,
    onToggleControlMode,
    onApproveDraft,
    onSendMessage,
    onOpenDrawer,
    onBackMobile,
  }) => {
    const [composerText, setComposerText] = useState('');
    const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
    const [draftEditValue, setDraftEditValue] = useState('');

    if (!thread) {
      return (
        <section className="flex h-full flex-1 items-center justify-center bg-[#FFFFFF] text-sm text-slate-400">
          Select a WhatsApp conversation to begin.
        </section>
      );
    }

    const handleSend = (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = composerText.trim();
      if (!trimmed) return;
      onSendMessage(thread.id, trimmed);
      setComposerText('');
    };

    const isAutoPilot = thread.controlMode === 'auto_pilot';

    return (
      <section
        aria-label="Linda Chat Canvas"
        className="flex h-full min-w-0 flex-1 flex-col bg-[#FFFFFF] text-[#0F172A]"
      >
        {/* Sticky Top Control Bar */}
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            {onBackMobile && (
              <button
                type="button"
                onClick={onBackMobile}
                className="rounded p-1 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Back to queue"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-[#0F172A]">{thread.leadName}</h1>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-600">
                  {thread.phoneMask}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">{thread.preferredArea}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Socket.io :5000 Status */}
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                socketConnected
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-red-200 bg-red-50 text-[#E31E24]'
              }`}
              title="Socket.io :5000"
            >
              {socketConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {socketConnected ? ':5000 Live' : 'Offline'}
            </span>

            {/* Auto-Pilot vs Co-Pilot Toggle */}
            <button
              type="button"
              onClick={() =>
                onToggleControlMode(thread.id, isAutoPilot ? 'co_pilot' : 'auto_pilot')
              }
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                isAutoPilot
                  ? 'border-[#0F172A] bg-[#0F172A] text-white'
                  : 'border-[#E2E8F0] bg-slate-50 text-[#0F172A] hover:bg-slate-100'
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
              {isAutoPilot ? 'Auto-Pilot' : 'Co-Pilot'}
            </button>

            {/* 1-Click Human Takeover */}
            <button
              type="button"
              onClick={() => onToggleControlMode(thread.id, 'co_pilot')}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#E31E24] px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
            >
              <UserCheck className="h-3.5 w-3.5" />
              Takeover
            </button>

            {/* Drawer Toggle for < 1280px */}
            <button
              type="button"
              onClick={onOpenDrawer}
              className="rounded-md border border-[#E2E8F0] p-1.5 text-slate-600 hover:bg-slate-100 xl:hidden"
              aria-label="Open Context Drawer"
            >
              <PanelRightOpen className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Message Stream */}
        <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4">
          {thread.messages.map((msg) => {
            const isInbound = msg.sender === 'inbound';
            const isLinda = msg.sender === 'linda_ai';
            const isEditing = editingDraftId === msg.id;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isInbound ? 'items-start' : 'items-end'}`}
              >
                <div
                  className={`max-w-[78%] rounded-xl px-3.5 py-2.5 text-xs shadow-sm ${
                    isInbound
                      ? 'border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A]'
                      : isLinda
                      ? 'border border-slate-700 bg-[#0F172A] text-white'
                      : 'bg-[#E31E24] text-white'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-3 text-[10px] opacity-75">
                    <span className="font-semibold uppercase tracking-wide">
                      {isInbound ? thread.leadName : isLinda ? 'Linda AI' : 'Agent'}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        value={draftEditValue}
                        onChange={(e) => setDraftEditValue(e.target.value)}
                        rows={3}
                        className="w-full rounded border border-slate-500 bg-slate-800 p-2 text-xs text-white focus:outline-none"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingDraftId(null)}
                          className="rounded px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-700"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onApproveDraft(thread.id, msg.id, draftEditValue);
                            setEditingDraftId(null);
                          }}
                          className="rounded bg-[#E31E24] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          Save &amp; Send
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="leading-relaxed">{msg.text}</p>
                  )}

                  {/* Inline AI Draft Approval Bar */}
                  {msg.isDraft && !isEditing && (
                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-700 pt-2">
                      <span className="inline-flex items-center gap-1 text-[10px] text-amber-300">
                        <ShieldAlert className="h-3 w-3" />
                        Draft ({Math.round((msg.confidence ?? 0.9) * 100)}% conf.)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDraftId(msg.id);
                            setDraftEditValue(msg.text);
                          }}
                          className="inline-flex items-center gap-1 rounded border border-slate-500 px-2 py-0.5 text-[10px] text-slate-200 hover:bg-slate-800"
                        >
                          <Edit3 className="h-2.5 w-2.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onApproveDraft(thread.id, msg.id)}
                          className="inline-flex items-center gap-1 rounded bg-[#E31E24] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-red-700"
                        >
                          <Check className="h-2.5 w-2.5" />
                          Approve
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3"
        >
          <input
            type="text"
            value={composerText}
            onChange={(e) => setComposerText(e.target.value)}
            placeholder="Type a manual WhatsApp reply..."
            className="flex-1 rounded-md border border-[#E2E8F0] bg-slate-50 px-3 py-2 text-xs text-[#0F172A] placeholder:text-slate-400 focus:border-[#0F172A] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!composerText.trim()}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#E31E24] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:bg-red-700 disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
            Send
          </button>
        </form>
      </section>
    );
  }
);

LindaChatCanvas.displayName = 'LindaChatCanvas';
