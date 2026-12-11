import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Send, Paperclip, Smile, X, Search, MoreVertical, Users, ChevronDown } from 'lucide-react';
import type { Inbox3Chat, Inbox3Message, Inbox3PendingAttachment } from './inbox3.types';
import type { Inbox3Strings } from './inbox3.i18n';
import { formatDateSeparator, getDateKey, getInitials } from './inbox3.utils';
import { Inbox3EmojiPicker } from './Inbox3EmojiPicker';
import { Inbox3MessageBubble } from './Inbox3MessageBubble';
import { Inbox3VoiceRecorder } from './Inbox3VoiceRecorder';
import { Inbox3ForwardModal } from './Inbox3ForwardModal';
import { Inbox3EmptyState } from './Inbox3EmptyState';
import { Inbox3AttachmentPreview } from './Inbox3AttachmentPreview';

interface Inbox3ConversationPaneProps {
  apiBase: string;
  chat: Inbox3Chat | null;
  chats: Inbox3Chat[];
  messages: Inbox3Message[];
  draft: string;
  strings: Inbox3Strings;
  onDraftChange: (val: string) => void;
  onSend: (quotedMessageId?: string, attachment?: Inbox3PendingAttachment | null) => void;
  onReact: (messageId: string, emoji: string) => void;
  onForward: (targetChatId: string, message: Inbox3Message) => void;
  hasMoreMessages?: boolean;
  isLoadingMoreMessages?: boolean;
  onLoadMoreMessages?: () => void;
}

export const Inbox3ConversationPane: React.FC<Inbox3ConversationPaneProps> = ({
  apiBase,
  chat,
  chats,
  messages,
  draft,
  strings,
  onDraftChange,
  onSend,
  onReact,
  onForward,
  hasMoreMessages,
  isLoadingMoreMessages,
  onLoadMoreMessages,
}) => {
  const [quotedMsg, setQuotedMsg] = useState<Inbox3Message | null>(null);
  const [forwardMsg, setForwardMsg] = useState<Inbox3Message | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showChatSearch, setShowChatSearch] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [attachment, setAttachment] = useState<Inbox3PendingAttachment | null>(null);
  const [showScrollFab, setShowScrollFab] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, chat?.id]);

  useEffect(() => {
    setQuotedMsg(null);
    setShowChatSearch(false);
    setChatSearchQuery('');
    setShowEmojiPicker(false);
    textareaRef.current?.focus();
  }, [chat?.id]);

  const filteredMessages = useMemo(() => {
    const q = chatSearchQuery.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(m => m.body.toLowerCase().includes(q));
  }, [messages, chatSearchQuery]);

  if (!chat) {
    return <Inbox3EmptyState strings={strings} />;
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
    } else if (e.key === 'Escape') {
      setShowEmojiPicker(false);
      setQuotedMsg(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    const isAudio = file.type.startsWith('audio/');
    const kind = isImage ? 'image' : isVideo ? 'video' : isAudio ? 'audio' : 'document';
    setAttachment({
      file,
      previewUrl: isImage ? URL.createObjectURL(file) : null,
      kind,
    });
    e.target.value = '';
  };

  const handleCanvasScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollFab(distanceFromBottom > 140);
  };

  const firstUnreadIdx =
    chat.unreadCount > 0 && filteredMessages.length >= chat.unreadCount
      ? filteredMessages.length - chat.unreadCount
      : -1;

  return (
    <main className="relative flex-1 flex flex-col min-w-0 min-h-0 h-full overflow-hidden bg-[#EFEAE2] dark:bg-[#0B141A]">
      {/* Sticky Chat Header */}
      <header className="sticky top-0 z-20 h-14 shrink-0 px-4 flex items-center justify-between bg-[#F0F2F5] dark:bg-[#202C33] border-b border-slate-200 dark:border-[#222E35]">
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
      <div
        ref={scrollContainerRef}
        onScroll={handleCanvasScroll}
        className="relative flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden px-4 md:px-10 py-4 space-y-1.5"
      >
        {hasMoreMessages && onLoadMoreMessages && (
          <div className="flex justify-center pb-2">
            <button
              type="button"
              onClick={onLoadMoreMessages}
              disabled={isLoadingMoreMessages}
              className="px-4 py-1.5 rounded-full text-xs font-medium bg-white/90 dark:bg-[#182229] text-[#008069] dark:text-[#25D366] shadow-sm hover:bg-white dark:hover:bg-[#202C33] disabled:opacity-50 transition"
            >
              {isLoadingMoreMessages ? strings.loadingMore : strings.loadMoreMessages}
            </button>
          </div>
        )}
        {filteredMessages.length === 0 && chatSearchQuery.trim() ? (
          <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
            {strings.noMatches}
          </div>
        ) : (
          filteredMessages.map((msg, idx) => {
            const prevMsg = idx > 0 ? filteredMessages[idx - 1] : null;
            const showDatePill =
              !prevMsg || getDateKey(prevMsg.timestamp) !== getDateKey(msg.timestamp);
            const showUnreadBanner = idx === firstUnreadIdx;
            return (
              <React.Fragment key={msg.id}>
                {showDatePill && (
                  <div className="flex justify-center my-2">
                    <span className="px-3 py-1 rounded-lg bg-white/90 dark:bg-[#182229] text-[11px] font-medium text-slate-600 dark:text-slate-300 shadow-sm">
                      {formatDateSeparator(msg.timestamp, strings.today, strings.yesterday)}
                    </span>
                  </div>
                )}
                {showUnreadBanner && (
                  <div className="flex justify-center my-2">
                    <span className="px-3 py-1 rounded-full bg-[#D9FDD3] dark:bg-[#005C4B] text-[11px] font-semibold text-[#008069] dark:text-[#25D366] shadow-sm">
                      {chat.unreadCount} {strings.unreadMessages}
                    </span>
                  </div>
                )}
                <Inbox3MessageBubble
                  apiBase={apiBase}
                  msg={msg}
                  isGroup={chat.isGroup}
                  strings={strings}
                  onReply={setQuotedMsg}
                  onReact={onReact}
                  onForward={setForwardMsg}
                />
              </React.Fragment>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {showScrollFab && (
        <button
          type="button"
          title={strings.scrollToBottom}
          onClick={() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' })}
          className="absolute bottom-20 end-5 z-20 w-10 h-10 rounded-full bg-white dark:bg-[#202C33] text-slate-600 dark:text-slate-200 shadow-lg border border-slate-200 dark:border-[#2A3942] flex items-center justify-center hover:bg-slate-50 dark:hover:bg-[#2A3942] transition"
        >
          <ChevronDown size={18} />
          {chat.unreadCount > 0 && (
            <span className="absolute -top-1.5 -end-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#25D366] text-[#111B21] text-[10px] font-bold flex items-center justify-center">
              {chat.unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Quoted Reply Banner */}
      {quotedMsg && (
        <div className="shrink-0 min-w-0 px-4 py-2 bg-[#F0F2F5] dark:bg-[#202C33] border-t border-slate-200 dark:border-[#222E35] flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1 border-s-4 border-[#008069] dark:border-[#00A884] ps-2.5 text-xs text-slate-700 dark:text-slate-200 truncate">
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
      <Inbox3AttachmentPreview attachment={attachment} onClear={() => setAttachment(null)} />

      {/* Emoji Picker Popover */}
      {showEmojiPicker && (
        <Inbox3EmojiPicker
          onSelect={emoji => {
            onDraftChange(`${draft}${emoji}`);
          }}
        />
      )}

      {/* Bottom Composer */}
      <div className="shrink-0 min-w-0 px-3 py-2.5 bg-[#F0F2F5] dark:bg-[#202C33] flex items-end gap-2">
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
          ref={textareaRef}
          rows={1}
          value={draft}
          onChange={e => onDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={strings.typeMessage}
          className="flex-1 min-w-0 resize-none rounded-lg px-3.5 py-2 text-xs bg-white dark:bg-[#2A3942] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none max-h-28"
        />
        {draft.trim() || attachment ? (
          <button
            type="button"
            onClick={triggerSend}
            title={strings.sendTitle}
            className="p-2.5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white transition"
          >
            <Send size={17} />
          </button>
        ) : (
          <Inbox3VoiceRecorder
            strings={strings}
            onSendVoiceNote={file =>
              onSend(quotedMsg?.id, { file, previewUrl: null, kind: 'audio' })
            }
          />
        )}
      </div>

      <Inbox3ForwardModal
        message={forwardMsg}
        chats={chats}
        strings={strings}
        onClose={() => setForwardMsg(null)}
        onForward={onForward}
      />
    </main>
  );
};
