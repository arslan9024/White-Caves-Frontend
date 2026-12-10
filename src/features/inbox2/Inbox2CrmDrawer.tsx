import React from 'react';
import { UserPlus, Calendar, Sparkles, Building2 } from 'lucide-react';
import type { Inbox2Chat } from './inbox2.types';

interface Inbox2CrmDrawerProps {
  chat: Inbox2Chat | null;
  onInsertSuggestedReply: (text: string) => void;
}

export const Inbox2CrmDrawer: React.FC<Inbox2CrmDrawerProps> = ({
  chat,
  onInsertSuggestedReply,
}) => {
  if (!chat) return null;

  const suggestedReply = `Marhaba ${chat.name}! Thank you for contacting White Caves Real Estate. Would you like to schedule a viewing today?`;

  return (
    <aside className="w-[320px] shrink-0 border-l border-slate-200 dark:border-[#222E35] bg-white dark:bg-[#111B21] flex flex-col overflow-y-auto p-4 space-y-4">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          CRM Context
        </h3>
        <div className="mt-2 p-3 rounded-xl bg-[#F0F2F5] dark:bg-[#202C33] space-y-1">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {chat.name}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {chat.phone ?? 'No E.164 phone'}
          </div>
          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#D9FDD3] text-[#008069] dark:bg-[#005C4B] dark:text-[#00A884]">
            Active WhatsApp Thread
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Quick CRM Actions
        </h4>
        <button
          type="button"
          className="w-full px-3 py-2 rounded-lg bg-[#F0F2F5] dark:bg-[#202C33] hover:bg-slate-200 dark:hover:bg-[#2A3942] text-xs font-medium text-slate-800 dark:text-slate-100 flex items-center gap-2"
        >
          <UserPlus size={14} className="text-[#008069] dark:text-[#00A884]" />
          Create / Link Lead
        </button>
        <button
          type="button"
          className="w-full px-3 py-2 rounded-lg bg-[#F0F2F5] dark:bg-[#202C33] hover:bg-slate-200 dark:hover:bg-[#2A3942] text-xs font-medium text-slate-800 dark:text-slate-100 flex items-center gap-2"
        >
          <Calendar size={14} className="text-[#008069] dark:text-[#00A884]" />
          Book Viewing
        </button>
        <button
          type="button"
          className="w-full px-3 py-2 rounded-lg bg-[#F0F2F5] dark:bg-[#202C33] hover:bg-slate-200 dark:hover:bg-[#2A3942] text-xs font-medium text-slate-800 dark:text-slate-100 flex items-center gap-2"
        >
          <Building2 size={14} className="text-[#008069] dark:text-[#00A884]" />
          Share Masked Property Card
        </button>
      </div>

      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Sparkles size={13} className="text-[#008069] dark:text-[#00A884]" />
          Linda AI Suggested Reply
        </h4>
        <button
          type="button"
          onClick={() => onInsertSuggestedReply(suggestedReply)}
          className="w-full text-left p-3 rounded-xl border border-[#008069]/30 dark:border-[#00A884]/30 bg-[#D9FDD3]/40 dark:bg-[#005C4B]/30 text-xs text-slate-700 dark:text-slate-200 hover:opacity-90 transition"
        >
          {suggestedReply}
          <span className="block mt-1.5 text-[10px] font-semibold text-[#008069] dark:text-[#00A884]">
            Click to insert into composer
          </span>
        </button>
      </div>
    </aside>
  );
};
