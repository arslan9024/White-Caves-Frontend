import React, { useRef } from 'react';
import { Send, Paperclip, Smile, X } from 'lucide-react';
import type { Inbox3Message, Inbox3PendingAttachment } from './inbox3.types';
import type { Inbox3Strings } from './inbox3.i18n';
import { Inbox3EmojiPicker } from './Inbox3EmojiPicker';
import { Inbox3VoiceRecorder } from './Inbox3VoiceRecorder';
import { Inbox3AttachmentPreview } from './Inbox3AttachmentPreview';

interface Inbox3ComposerProps {
  draft: string;
  strings: Inbox3Strings;
  quotedMsg: Inbox3Message | null;
  attachment: Inbox3PendingAttachment | null;
  showEmojiPicker: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  onDraftChange: (val: string) => void;
  onClearQuoted: () => void;
  onClearAttachment: () => void;
  onToggleEmojiPicker: () => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onSend: () => void;
  onSendVoiceNote: (file: File) => void;
}

export const Inbox3Composer: React.FC<Inbox3ComposerProps> = ({
  draft,
  strings,
  quotedMsg,
  attachment,
  showEmojiPicker,
  textareaRef,
  onDraftChange,
  onClearQuoted,
  onClearAttachment,
  onToggleEmojiPicker,
  onFileChange,
  onKeyDown,
  onSend,
  onSendVoiceNote,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <>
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
            onClick={onClearQuoted}
            className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <Inbox3AttachmentPreview attachment={attachment} onClear={onClearAttachment} />

      {showEmojiPicker && (
        <Inbox3EmojiPicker
          onSelect={emoji => {
            onDraftChange(`${draft}${emoji}`);
          }}
        />
      )}

      <div className="shrink-0 min-w-0 px-3 py-2.5 bg-[#F0F2F5] dark:bg-[#202C33] flex items-end gap-2">
        <button
          type="button"
          title={strings.emojiTitle}
          onClick={onToggleEmojiPicker}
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
        <input ref={fileInputRef} type="file" className="hidden" onChange={onFileChange} />
        <textarea
          ref={textareaRef}
          rows={1}
          value={draft}
          onChange={e => onDraftChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={strings.typeMessage}
          className="flex-1 min-w-0 resize-none rounded-lg px-3.5 py-2 text-xs bg-white dark:bg-[#2A3942] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none max-h-28"
        />
        {draft.trim() || attachment ? (
          <button
            type="button"
            onClick={onSend}
            title={strings.sendTitle}
            className="p-2.5 rounded-full bg-[#008069] dark:bg-[#00A884] text-white transition"
          >
            <Send size={17} />
          </button>
        ) : (
          <Inbox3VoiceRecorder strings={strings} onSendVoiceNote={onSendVoiceNote} />
        )}
      </div>
    </>
  );
};
