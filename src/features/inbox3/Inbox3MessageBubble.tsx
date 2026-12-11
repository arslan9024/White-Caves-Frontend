import React from 'react';
import { Check, CheckCheck, FileText, Reply } from 'lucide-react';
import type { Inbox3Message } from './inbox3.types';
import type { Inbox3Strings } from './inbox3.i18n';
import { formatMessageTime, getSenderColorClass, getSenderDisplayName } from './inbox3.utils';

interface Inbox3MessageBubbleProps {
  apiBase: string;
  msg: Inbox3Message;
  isGroup: boolean;
  strings: Inbox3Strings;
  onReply: (msg: Inbox3Message) => void;
}

export const Inbox3MessageBubble: React.FC<Inbox3MessageBubbleProps> = ({
  apiBase,
  msg,
  isGroup,
  strings,
  onReply,
}) => {
  const senderName = getSenderDisplayName(msg.author, msg.from);

  return (
    <div
      onDoubleClick={() => onReply(msg)}
      className={`group flex items-end gap-1.5 ${msg.fromMe ? 'justify-end' : 'justify-start'}`}
    >
      {!msg.fromMe && (
        <button
          type="button"
          title={strings.replyAction}
          onClick={() => onReply(msg)}
          className="opacity-0 group-hover:opacity-100 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
        >
          <Reply size={14} />
        </button>
      )}
      <div
        className={`relative max-w-[78%] md:max-w-[68%] rounded-lg px-3 py-1.5 shadow-sm text-xs ${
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
        {msg.media?.hasMedia && (
          <a
            href={`${apiBase}/api/whatsapp/master/media/${encodeURIComponent(msg.id)}`}
            target="_blank"
            rel="noreferrer"
            className="mb-1 flex items-center gap-1.5 text-[11px] text-[#008069] dark:text-[#25D366] underline"
          >
            <FileText size={13} />
            <span>{msg.media.filename ?? msg.media.type ?? strings.mediaAttachment}</span>
          </a>
        )}
        <div className="whitespace-pre-wrap break-words leading-relaxed">{msg.body}</div>
        <div className="flex items-center justify-end gap-1 mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
          <span>{formatMessageTime(msg.timestamp)}</span>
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
      {msg.fromMe && (
        <button
          type="button"
          title={strings.replyAction}
          onClick={() => onReply(msg)}
          className="opacity-0 group-hover:opacity-100 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
        >
          <Reply size={14} />
        </button>
      )}
    </div>
  );
};
