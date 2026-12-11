import React from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import type { Inbox3PendingAttachment } from './inbox3.types';

interface Inbox3AttachmentPreviewProps {
  attachment: Inbox3PendingAttachment | null;
  onClear: () => void;
}

export const Inbox3AttachmentPreview: React.FC<Inbox3AttachmentPreviewProps> = ({
  attachment,
  onClear,
}) => {
  if (!attachment) return null;
  return (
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
        onClick={onClear}
        className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
      >
        <X size={15} />
      </button>
    </div>
  );
};
