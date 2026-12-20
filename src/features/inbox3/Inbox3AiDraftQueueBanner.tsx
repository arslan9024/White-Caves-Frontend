import React, { useState } from 'react';
import { Check, X, Sparkles, Edit3 } from 'lucide-react';
import type { Inbox3AiDraft } from './useInbox3Queries';
import { maskSensitivePreview } from './inbox3ThreadMeta.fp';

interface Inbox3AiDraftQueueBannerProps {
  drafts: Inbox3AiDraft[];
  onApprove: (draftId: string, editedText?: string) => void;
  onReject: (draftId: string) => void;
  isBusy?: boolean;
}

// @public-api
export const Inbox3AiDraftQueueBanner: React.FC<Inbox3AiDraftQueueBannerProps> = ({
  drafts,
  onApprove,
  onReject,
  isBusy = false,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedText, setEditedText] = useState('');

  if (drafts.length === 0) return null;
  const activeDraft = drafts[0];
  const isEditing = editingId === activeDraft.id;

  const startEdit = () => {
    setEditingId(activeDraft.id);
    setEditedText(activeDraft.draftText);
  };

  const handleApprove = () => {
    onApprove(activeDraft.id, isEditing ? editedText : undefined);
    setEditingId(null);
    setEditedText('');
  };

  return (
    <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>AI Draft ({activeDraft.aiEmployee})</span>
          {drafts.length > 1 && (
            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px]">
              +{drafts.length - 1} more
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {!isEditing && (
            <button
              type="button"
              onClick={startEdit}
              disabled={isBusy}
              className="inline-flex items-center gap-1 rounded border border-slate-600 bg-slate-800 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-700"
            >
              <Edit3 className="h-3 w-3" />
              Edit
            </button>
          )}
          <button
            type="button"
            onClick={handleApprove}
            disabled={isBusy}
            className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            <Check className="h-3 w-3" />
            Approve & Send
          </button>
          <button
            type="button"
            onClick={() => onReject(activeDraft.id)}
            disabled={isBusy}
            className="inline-flex items-center gap-1 rounded bg-red-600/80 px-2 py-1 text-[11px] font-medium text-white hover:bg-red-500 disabled:opacity-50"
          >
            <X className="h-3 w-3" />
            Reject
          </button>
        </div>
      </div>
      {isEditing ? (
        <textarea
          value={editedText}
          onChange={e => setEditedText(e.target.value)}
          rows={2}
          className="mt-2 w-full rounded border border-slate-700 bg-slate-900 p-2 text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
        />
      ) : (
        <p className="mt-1.5 whitespace-pre-wrap text-slate-200">
          {maskSensitivePreview(activeDraft.draftText)}
        </p>
      )}
    </div>
  );
};
