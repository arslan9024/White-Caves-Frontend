import React from 'react';
import { MessageSquare, Users, Sparkles, Send, FileCheck } from 'lucide-react';
import { useNinaInbox } from './NinaInbox.logic';
import { classifyNinaIntent } from '../../../lib/codecs/ninaIntentRules.fp';

export const NinaInboxView: React.FC = () => {
  const {
    messages,
    selectedMessage,
    setSelectedMessage,
    activeTab,
    setActiveTab,
    pendingApprovals,
    approveDraft,
  } = useNinaInbox();
  const selectedIntent = selectedMessage ? classifyNinaIntent(selectedMessage.text) : null;

  return (
    <div className="flex h-full bg-[#0F172A] text-slate-50 rounded-xl border border-slate-800 overflow-hidden">
      {/* Left Chat List */}
      <div className="w-[380px] border-r border-slate-800 flex flex-col">
        <div className="p-4 border-b border-slate-800 bg-[#131D31]">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare size={18} color="#E31E24" />
            <h3 className="m-0 text-base font-extrabold">Nina &amp; Linda A2A Inbox</h3>
          </div>

          <div className="flex gap-1.5">
            {(['ALL', 'AGENT_D2', 'CAMPAIGNS'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-2 py-1 rounded-md border-none text-xs font-bold text-white cursor-pointer ${
                  activeTab === tab ? 'bg-[#E31E24]' : 'bg-slate-800'
                }`}
              >
                {tab === 'ALL'
                  ? 'All Chats'
                  : tab === 'AGENT_D2'
                    ? 'Agent D2 (Co-Broke)'
                    : 'Campaigns'}
              </button>
            ))}
          </div>
        </div>

        {/* Message Thread List */}
        <div className="flex-1 overflow-y-auto">
          {pendingApprovals.map(item => (
            <div key={item.id} className="p-3 border-b border-slate-800 bg-blue-950/70">
              <div className="flex justify-between text-xs font-bold text-blue-300">
                <span>{item.name}</span>
                <span>{item.approved ? 'APPROVED' : 'PENDING APPROVAL'}</span>
              </div>
              <div className="text-xs text-slate-200 my-1">{item.draftReply}</div>
              {!item.approved && (
                <button
                  onClick={() => approveDraft(item.id)}
                  className="px-2 py-1 text-[11px] font-bold bg-emerald-500 text-white border-none rounded cursor-pointer hover:bg-emerald-600"
                >
                  Approve &amp; Send
                </button>
              )}
            </div>
          ))}

          {messages.map(item => {
            const isSelected = selectedMessage?.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedMessage(item)}
                className={`px-4 py-3.5 border-b border-slate-800 cursor-pointer ${
                  isSelected ? 'bg-slate-800' : 'bg-transparent hover:bg-slate-800/40'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    {item.isAgentD2 && <Users size={14} color="#F59E0B" />}
                    <span>{item.senderName}</span>
                  </div>
                  <span className="text-[11px] text-slate-400">{item.timestamp}</span>
                </div>
                <div className="text-xs text-slate-300 truncate">{item.text}</div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    {item.intent?.label ?? 'GENERAL'}
                  </span>
                  {item.campaignSource && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-950/60 text-red-300">
                      {item.campaignSource}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Chat Detail */}
      <div className="flex-1 flex flex-col">
        {selectedMessage ? (
          <>
            <div className="p-4 border-b border-slate-800 bg-[#131D31] flex justify-between items-center">
              <div>
                <div className="font-extrabold text-sm">{selectedMessage.senderName}</div>
                <div className="text-xs text-slate-400">{selectedMessage.senderPhone}</div>
              </div>
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold">
                <Sparkles size={14} />
                <span>Intent: {selectedIntent?.label ?? 'GENERAL'}</span>
              </div>
            </div>

            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              <div className="bg-slate-800/80 p-3.5 rounded-xl max-w-[80%] text-sm text-slate-100">
                {selectedMessage.text}
              </div>
              <div className="bg-emerald-950/40 border border-emerald-800/50 p-3.5 rounded-xl text-xs text-emerald-200 flex items-center gap-2">
                <FileCheck size={16} />
                <span>
                  Approval-gated mode active: AI Nina drafts are queued for human approval before
                  sending.
                </span>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                placeholder="Reply as Linda AI or send co-broking terms..."
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white outline-none text-sm"
              />
              <button className="bg-[#E31E24] border-none rounded-lg px-3.5 py-2 text-white cursor-pointer flex items-center">
                <Send size={16} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-500">
            Select a message to inspect Nina A2A Co-Broking telemetry.
          </div>
        )}
      </div>
    </div>
  );
};
