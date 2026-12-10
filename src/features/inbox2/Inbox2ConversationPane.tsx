import React, { useState } from 'react';
import { PanelRight, Send, Paperclip, Smile, Check, CheckCheck, X } from 'lucide-react';
import type { Inbox2Chat, Inbox2Message } from './inbox2.types';

interface Inbox2ConversationPaneProps {
  chat: Inbox2Chat | null;
  messages: Inbox2Message[];
  draft: string;
  onDraftChange: (val: string) => void;
  onSend: (quotedMessageId?: string) => void;
  onToggleCrmDrawer: () => void;
}

export const Inbox2ConversationPane: React.FC<Inbox2ConversationPaneProps> = ({
  chat,
  messages,
  draft,
  onDraftChange,
  onSend,
  onToggleCrmDrawer,
}) => {
  const [quotedMsg, setQuotedMsg] = useState<Inbox2Message | null>(null);

  if (!chat) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center bg-[#EFEAE2] dark:bg-[#0B141A] text-center p-6">
        <div className="max-w-md space-y-2">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
            White Caves WhatsApp Web (inbox2)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select a conversation from the left rail to view live LocalAuth messages and CRM
            context.
          </p>
        </div>
      </main>
    );
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend(quotedMsg?.id);
      setQuotedMsg(null);
    }
  };

  return (
    <main className="flex-1 flex flex-col min-w-0 bg-[#EFEAE2] dark:bg-[#0B141A]">
      {/* Chat Header */}
      <header className="h-14 px-4 flex items-center justify-between bg-[#F0F2F5] dark:bg-[#202C33] border-b border-slate-200 dark:border-[#222E35]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#008069] dark:bg-[#00A884] text-white flex items-center justify-center font-bold text-sm shrink-0">
            {chat.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {chat.name}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {chat.phone ?? (chat.isGroup ? 'WhatsApp Group' : 'WhatsApp Contact')}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleCrmDrawer}
          title="Toggle CRM Context Drawer"
          className="p-2 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300"
        >
          <PanelRight size={18} />
        </button>
      </header>

      {/* Message Canvas */}
      <div className="flex-1 overflow-y-auto px-4 md:px-10 py-4 space-y-2">
        {messages.map(msg => (
          <div
            key={msg.id}
            onDoubleClick={() => setQuotedMsg(msg)}
            className={`flex ${msg.fromMe ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[75%] rounded-lg px-3 py-1.5 shadow-sm text-xs ${
                msg.fromMe
                  ? 'bg-[#D9FDD3] dark:bg-[#005C4B] text-slate-900 dark:text-slate-100'
                  : 'bg-white dark:bg-[#202C33] text-slate-900 dark:text-slate-100'
              }`}
            >
              {msg.hasQuotedMsg && msg.quotedMsg && (
                <div className="mb-1 px-2 py-1 rounded bg-black/5 dark:bg-black/20 border-l-4 border-[#008069] dark:border-[#00A884] text-[11px] opacity-80">
                  {msg.quotedMsg.body}
                </div>
              )}
              <div className="whitespace-pre-wrap break-words leading-relaxed">{msg.body}</div>
              <div className="flex items-center justify-end gap-1 mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                <span>
                  {new Date(msg.timestamp * 1000).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                {msg.fromMe &&
                  (msg.ack >= 2 ? (
                    <CheckCheck
                      size={13}
                      className={msg.ack >= 3 ? 'text-[#53BDEB]' : 'text-slate-400'}
                    />
                  ) : (
                    <Check size={13} className="text-slate-400" />
                  ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quoted Reply Banner */}
      {quotedMsg && (
        <div className="px-4 py-2 bg-[#F0F2F5] dark:bg-[#202C33] border-t border-slate-200 dark:border-[#222E35] flex items-center justify-between gap-2">
          <div className="border-l-4 border-[#008069] pl-2 text-xs text-slate-700 dark:text-slate-200 truncate">
            Replying to: {quotedMsg.body}
          </div>
          <button type="button" onClick={() => setQuotedMsg(null)} className="text-slate-500">
            <X size={15} />
          </button>
        </div>
      )}

      {/* Bottom Composer */}
      <div className="px-3 py-2.5 bg-[#F0F2F5] dark:bg-[#202C33] flex items-end gap-2">
        <button
          type="button"
          title="Emoji"
          className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900"
        >
          <Smile size={20} />
        </button>
        <button
          type="button"
          title="Attach"
          className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900"
        >
          <Paperclip size={20} />
        </button>
        <textarea
          rows={1}
          value={draft}
          onChange={e => onDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message"
          className="flex-1 resize-none rounded-lg px-3 py-2 text-xs bg-white dark:bg-[#2A3942] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => {
            onSend(quotedMsg?.id);
            setQuotedMsg(null);
          }}
          className="p-2.5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white hover:opacity-90 transition"
        >
          <Send size={16} />
        </button>
      </div>
    </main>
  );
};
