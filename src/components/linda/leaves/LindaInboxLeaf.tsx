// FILE: src/components/linda/leaves/LindaInboxLeaf.tsx
import React, { FC } from 'react';
import { Bot, Hand, Radio, ShieldCheck } from 'lucide-react';
import { LindaThreadSidebar } from '../LindaThreadSidebar';
import { LindaChatCanvas } from '../LindaChatCanvas';
import type { LindaControlMode, LindaThread } from '../../../services/lindaSocket.service';

export interface LindaInboxLeafProps {
  threads: LindaThread[];
  selectedThread: LindaThread | null;
  selectedThreadId: string;
  socketConnected: boolean;
  mobileShowChat: boolean;
  onSelectThread: (threadId: string) => void;
  onBackToQueue: () => void;
  onToggleControlMode: (threadId: string, mode: LindaControlMode) => void;
  onApproveDraft: (threadId: string, messageId: string, editedText?: string) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onOpenInspector: () => void;
}

export const LindaInboxLeaf: FC<LindaInboxLeafProps> = ({
  threads,
  selectedThread,
  selectedThreadId,
  socketConnected,
  mobileShowChat,
  onSelectThread,
  onBackToQueue,
  onToggleControlMode,
  onApproveDraft,
  onSendMessage,
  onOpenInspector,
}) => {
  const isAutoPilot = selectedThread?.controlMode === 'auto_pilot';

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#FFFFFF]">
      {/* Sticky Top Control Bar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#FFFFFF] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[#0F172A]">
            <Radio
              className={`h-3.5 w-3.5 ${socketConnected ? 'text-emerald-600' : 'text-amber-500'}`}
            />
            <span>Socket.io (:5000)</span>
            <span className="text-[11px] text-slate-500">
              {socketConnected ? 'Live' : 'Reconnecting'}
            </span>
          </span>

          {selectedThread && (
            <button
              type="button"
              onClick={() =>
                onToggleControlMode(
                  selectedThread.id,
                  isAutoPilot ? 'co_pilot' : 'auto_pilot'
                )
              }
              data-testid="linda-mode-toggle"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              <Bot className="h-3.5 w-3.5 text-[#E31E24]" />
              <span>{isAutoPilot ? 'Auto-Pilot' : 'Co-Pilot'}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {selectedThread && (
            <>
              <button
                type="button"
                onClick={onOpenInspector}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-slate-600" />
                <span>Inspector</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleControlMode(selectedThread.id, 'co_pilot')}
                data-testid="linda-human-takeover-btn"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#E31E24] px-3 py-1 text-xs font-semibold text-white shadow-sm hover:bg-[#c8191e]"
              >
                <Hand className="h-3.5 w-3.5" />
                <span>Human Takeover</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* 280px Conversation Queue + Fluid Chat Canvas */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[280px_minmax(420px,1fr)]">
        <div
          className={`${
            mobileShowChat ? 'hidden lg:block' : 'block'
          } h-full overflow-hidden border-e border-slate-200`}
        >
          <LindaThreadSidebar
            threads={threads}
            selectedThreadId={selectedThreadId}
            onSelectThread={onSelectThread}
          />
        </div>

        <div className={`${mobileShowChat ? 'block' : 'hidden lg:block'} h-full overflow-hidden`}>
          <LindaChatCanvas
            thread={selectedThread}
            socketConnected={socketConnected}
            onOpenDrawer={onOpenInspector}
            onToggleControlMode={onToggleControlMode}
            onApproveDraft={onApproveDraft}
            onSendMessage={onSendMessage}
          />
        </div>
      </div>
    </div>
  );
};

export default LindaInboxLeaf;
