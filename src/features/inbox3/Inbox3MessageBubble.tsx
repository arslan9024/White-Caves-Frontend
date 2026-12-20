import React, { useState } from 'react';
import { Check, CheckCheck, Clock, FileText, Forward, Reply, Smile } from 'lucide-react';
import { mapMessageAckToTick } from '../../utils/inbox3AckTicks.fp';
import type { Inbox3Message } from './inbox3.types';
import type { Inbox3Strings } from './inbox3.i18n';
import { formatMessageTime, getSenderColorClass, getSenderDisplayName } from './inbox3.utils';
import { INBOX3_ENDPOINTS, INBOX3_QUICK_REACTIONS } from './inbox3.constants';

interface Inbox3MessageBubbleProps {
  apiBase: string;
  msg: Inbox3Message;
  isGroup: boolean;
  strings: Inbox3Strings;
  onReply: (msg: Inbox3Message) => void;
  onReact: (messageId: string, emoji: string) => void;
  onForward: (msg: Inbox3Message) => void;
}

export const Inbox3MessageBubble: React.FC<Inbox3MessageBubbleProps> = ({
  apiBase,
  msg,
  isGroup,
  strings,
  onReply,
  onReact,
  onForward,
}) => {
  const [showReactBar, setShowReactBar] = useState(false);
  const senderName = getSenderDisplayName(msg.author, msg.from);
  const mediaUrl = `${apiBase}${INBOX3_ENDPOINTS.MASTER_MEDIA_PREFIX}/${encodeURIComponent(msg.id)}`;
  const mime = msg.media?.mimetype ?? '';
  const mediaType = msg.media?.type ?? '';
  const isImage = mime.startsWith('image/') || mediaType === 'image' || mediaType === 'sticker';
  const isVideo = mime.startsWith('video/') || mediaType === 'video';
  const isAudio = mime.startsWith('audio/') || mediaType === 'audio' || mediaType === 'ptt';
  const tickStatus = msg.isOptimistic ? 'pending' : mapMessageAckToTick(msg.ack);
  const isPending = tickStatus === 'pending' || msg.ackLabel === 'pending';

  const actionButtons = (
    <div className="relative z-10 shrink-0 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition">
      <button
        type="button"
        title={strings.replyAction}
        onClick={() => onReply(msg)}
        className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
      >
        <Reply size={14} />
      </button>
      <button
        type="button"
        title={strings.reactAction}
        onClick={() => setShowReactBar(prev => !prev)}
        className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
      >
        <Smile size={14} />
      </button>
      <button
        type="button"
        title={strings.forwardAction}
        onClick={() => onForward(msg)}
        className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
      >
        <Forward size={14} />
      </button>
      {showReactBar && (
        <div className="absolute bottom-7 start-0 z-30 flex items-center gap-1 px-2 py-1 rounded-full bg-white dark:bg-[#233138] shadow-lg border border-slate-200 dark:border-[#2A3942]">
          {INBOX3_QUICK_REACTIONS.map(emoji => (
            <button
              key={emoji}
              type="button"
              onClick={() => {
                onReact(msg.id, emoji);
                setShowReactBar(false);
              }}
              className="text-sm hover:scale-125 transition-transform"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div
      onDoubleClick={() => onReply(msg)}
      className={`group flex items-end gap-1.5 ${msg.fromMe ? 'justify-end' : 'justify-start'}`}
    >
      {!msg.fromMe && actionButtons}
      <div className="flex flex-col max-w-[78%] md:max-w-[68%]">
        <div
          className={`relative rounded-lg px-3 py-1.5 shadow-sm text-xs ${
            msg.fromMe
              ? 'bg-[#D9FDD3] dark:bg-[#005C4B] text-slate-900 dark:text-slate-100 rounded-se-none'
              : 'bg-white dark:bg-[#202C33] text-slate-900 dark:text-slate-100 rounded-ss-none'
          }`}
        >
          {isGroup && !msg.fromMe && senderName && (
            <div className={`text-[11px] font-semibold mb-0.5 ${getSenderColorClass(senderName)}`}>
              {senderName}
            </div>
          )}
          {msg.hasQuotedMsg && msg.quotedMsg && (
            <div className="mb-1 px-2 py-1 rounded bg-black/5 dark:bg-black/25 border-s-4 border-[#008069] dark:border-[#00A884] text-[11px] opacity-85">
              <div className="truncate">{msg.quotedMsg.body}</div>
            </div>
          )}
          {msg.media?.hasMedia && !msg.isOptimistic && (
            <div className="mb-1.5">
              {isImage ? (
                <a href={mediaUrl} target="_blank" rel="noreferrer" className="block">
                  <img
                    src={mediaUrl}
                    alt={msg.media.filename ?? strings.mediaAttachment}
                    className="max-h-60 rounded-md object-cover"
                    loading="lazy"
                  />
                </a>
              ) : isVideo ? (
                <video src={mediaUrl} controls className="max-h-60 rounded-md w-full" />
              ) : isAudio ? (
                <audio src={mediaUrl} controls className="max-w-full h-9" />
              ) : (
                <a
                  href={mediaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-black/5 dark:bg-black/20 text-[11px] text-[#008069] dark:text-[#25D366] underline"
                >
                  <FileText size={14} className="shrink-0" />
                  <span className="truncate">
                    {msg.media.filename ?? msg.media.type ?? strings.mediaAttachment}
                  </span>
                </a>
              )}
            </div>
          )}
          {msg.body && (
            <div className="whitespace-pre-wrap break-words leading-relaxed">{msg.body}</div>
          )}
          <div className="flex items-center justify-end gap-1 mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
            <span>{formatMessageTime(msg.timestamp)}</span>
            {msg.fromMe &&
              (isPending ? (
                <Clock size={12} className="text-slate-400" />
              ) : tickStatus === 'delivered' || tickStatus === 'read' ? (
                <CheckCheck
                  size={13}
                  className={tickStatus === 'read' ? 'text-[#53BDEB]' : 'text-slate-400'}
                />
              ) : (
                <Check size={13} className="text-slate-400" />
              ))}
          </div>
        </div>
        {msg.reactions && msg.reactions.length > 0 && (
          <div
            className={`flex flex-wrap gap-1 mt-0.5 ${msg.fromMe ? 'justify-end' : 'justify-start'}`}
          >
            {msg.reactions.map((r, i) => (
              <span
                key={`${r.emoji}-${i}`}
                className="px-1.5 py-0.5 rounded-full bg-white dark:bg-[#202C33] shadow-sm text-[11px] border border-slate-200 dark:border-[#2A3942]"
              >
                {r.emoji}
              </span>
            ))}
          </div>
        )}
      </div>
      {msg.fromMe && actionButtons}
    </div>
  );
};
