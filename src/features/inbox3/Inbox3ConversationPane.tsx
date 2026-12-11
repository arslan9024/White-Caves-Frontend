import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Send,
  Paperclip,
  Smile,
  X,
  Search,
  MoreVertical,
  Users,
  Image as ImageIcon,
} from 'lucide-react';
import type { Inbox3Chat, Inbox3Message, Inbox3PendingAttachment } from './inbox3.types';
import type { Inbox3Strings } from './inbox3.i18n';
import { formatDateSeparator, getDateKey, getInitials } from './inbox3.utils';
import { Inbox3EmojiPicker } from './Inbox3EmojiPicker';
import { Inbox3MessageBubble } from './Inbox3MessageBubble';

interface Inbox3ConversationPaneProps {
  apiBase: string;
  chat: Inbox3Chat | null;
  messages: Inbox3Message[];
  draft: string;
  strings: Inbox3Strings;
  onDraftChange: (val: string) => void;
  onSend: (quotedMessageId?: string, attachment?: Inbox3PendingAttachment | null) => void;
}

export const Inbox3ConversationPane: React.FC<Inbox3ConversationPaneProps> = ({
  apiBase,
  chat,
  messages,
  draft,
  strings,
  onDraftChange,
  onSend,
}) => {
  const [quotedMsg, setQuotedMsg] = useState<Inbox3Message | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showChatSearch, setShowChatSearch] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [attachment, setAttachment] = useState<Inbox3PendingAttachment | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, chat?.id]);

  useEffect(() => {
    setQuotedMsg(null);
    setShowChatSearch(false);
    setChatSearchQuery('');
    setShowEmojiPicker(false);
  }, [chat?.id]);

  const filteredMessages = useMemo(() => {
    const q = chatSearchQuery.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(m => m.body.toLowerCase().includes(q));
  }, [messages, chatSearchQuery]);

  if (!chat) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center bg-[#EFEAE2] dark:bg-[#0B141A] text-center p-6">
        <div className="max-w-md space-y-2.5">
          <div className="mx-auto w-14 h-14 rounded-full bg-[#D9FDD3] dark:bg-[#005C4B] text-[#008069] dark:text-[#25D366] flex items-center justify-center font-bold text-lg">
            WA
          </div>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
            {strings.emptyTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{strings.emptySubtitle}</p>
        </div>
      </main>
    );
  }

  const triggerSend = () => {
    if (!draft.trim() && !attachment) return;
    onSend(quotedMsg?.id, attachment);
    setQuotedMsg(null);
    setAttachment(null);
    setShowEmojiPicker(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      triggerSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    setAttachment({
      file,
      previewUrl: isImage ? URL.createObjectURL(file) : null,
      kind: isImage ? 'image' : 'document',
    });
    e.target.value = '';
  };

  return (
    <main className="relative flex-1 flex flex-col min-w-0 bg-[#EFEAE2] dark:bg-[#0B141A]">
      {/* Sticky Chat Header */}
      <header className="sticky top-0 z-20 h-14 px-4 flex items-center justify-between bg-[#F0F2F5] dark:bg-[#202C33] border-b border-slate-200 dark:border-[#222E35]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#008069] dark:bg-[#00A884] text-white flex items-center justify-center font-bold text-xs shrink-0">
            {chat.isGroup ? <Users size={17} /> : getInitials(chat.name)}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {chat.name}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {chat.phone ?? (chat.isGroup ? strings.whatsappGroup : strings.whatsappContact)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            title={strings.searchInChat}
            onClick={() => setShowChatSearch(prev => !prev)}
            className="p-2 rounded-full hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300"
          >
            <Search size={17} />
          </button>
          <button
            type="button"
            title="Menu"
            className="p-2 rounded-full hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300"
          >
            <MoreVertical size={17} />
          </button>
        </div>
      </header>

      {/* Search-in-chat Bar */}
      {showChatSearch && (
        <div className="px-4 py-2 bg-white dark:bg-[#111B21] border-b border-slate-200 dark:border-[#222E35] flex items-center gap-2">
          <Search size={14} className="text-slate-400 shrink-0" />
          <input
            type="text"
            value={chatSearchQuery}
            onChange={e => setChatSearchQuery(e.target.value)}
            placeholder={strings.searchInChat}
            className="flex-1 bg-transparent text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {chatSearchQuery && (
            <span className="text-[11px] text-slate-400">{filteredMessages.length}</span>
          )}
          <button
            type="button"
            onClick={() => {
              setShowChatSearch(false);
              setChatSearchQuery('');
            }}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Message Canvas */}
      <div className="flex-1 overflow-y-auto px-4 md:px-10 py-4 space-y-1.5">
        {filteredMessages.length === 0 && chatSearchQuery.trim() ? (
          <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
            {strings.noMatches}
          </div>
        ) : (
          filteredMessages.map((msg, idx) => {
            const prevMsg = idx > 0 ? filteredMessages[idx - 1] : null;
            const showDatePill =
              !prevMsg || getDateKey(prevMsg.timestamp) !== getDateKey(msg.timestamp);
            return (
              <React.Fragment key={msg.id}>
                {showDatePill && (
                  <div className="flex justify-center my-2">
                    <span className="px-3 py-1 rounded-lg bg-white/90 dark:bg-[#182229] text-[11px] font-medium text-slate-600 dark:text-slate-300 shadow-sm">
                      {formatDateSeparator(msg.timestamp, strings.today, strings.yesterday)}
                    </span>
                  </div>
                )}
                <Inbox3MessageBubble
                  apiBase={apiBase}
                  msg={msg}
                  isGroup={chat.isGroup}
                  strings={strings}
                  onReply={setQuotedMsg}
                />
              </React.Fragment>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quoted Reply Banner */}
      {quotedMsg && (
        <div className="px-4 py-2 bg-[#F0F2F5] dark:bg-[#202C33] border-t border-slate-200 dark:border-[#222E35] flex items-center justify-between gap-2">
          <div className="border-s-4 border-[#008069] dark:border-[#00A884] ps-2.5 text-xs text-slate-700 dark:text-slate-200 truncate">
            <span className="font-semibold text-[#008069] dark:text-[#25D366]">
              {strings.replyingTo}:{' '}
            </span>
            {quotedMsg.body}
          </div>
          <button
            type="button"
            onClick={() => setQuotedMsg(null)}
            className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Pending Attachment Preview */}
      {attachment && (
        <div className="px-4 py-2 bg-[#F0F2F5] dark:bg-[#202C33] border-t border-slate-200 dark:border-[#222E35] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {attachment.previewUrl ? (
              <img
                src={attachment.previewUrl}
                alt={attachment.file.name}
                className="w-10 h-10 rounded object-cover shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded bg-slate-200 dark:bg-[#2A3942] flex items-center justify-center shrink-0">
                <ImageIcon size={18} className="text-slate-500 dark:text-slate-300" />
              </div>
            )}
            <span className="text-xs text-slate-700 dark:text-slate-200 truncate">
              {attachment.file.name}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAttachment(null)}
            className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Emoji Picker Popover */}
      {showEmojiPicker && (
        <Inbox3EmojiPicker
          onSelect={emoji => {
            onDraftChange(`${draft}${emoji}`);
          }}
        />
      )}

      {/* Bottom Composer */}
      <div className="px-3 py-2.5 bg-[#F0F2F5] dark:bg-[#202C33] flex items-end gap-2">
        <button
          type="button"
          title={strings.emojiTitle}
          onClick={() => setShowEmojiPicker(prev => !prev)}
          className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/60"
        >
          <Smile size={20} />
        </button>
        <button
          type="button"
          title={strings.attachTitle}
          onClick={() => fileInputRef.current?.click()}
          className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/60"
        >
          <Paperclip size={20} />
        </button>
        <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />
        <textarea
          rows={1}
          value={draft}
          onChange={e => onDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={strings.typeMessage}
          className="flex-1 resize-none rounded-lg px-3.5 py-2 text-xs bg-white dark:bg-[#2A3942] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none max-h-28"
        />
        <button
          type="button"
          onClick={triggerSend}
          disabled={!draft.trim() && !attachment}
          title={strings.sendTitle}
          className="p-2.5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white disabled:opacity-40 transition"
        >
          <Send size={17} />
        </button>
      </div>
    </main>
  );
};
