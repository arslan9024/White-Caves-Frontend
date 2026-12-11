import React from 'react';
import { X, Forward, Users } from 'lucide-react';
import type { Inbox3Chat, Inbox3Message } from './inbox3.types';
import type { Inbox3Strings } from './inbox3.i18n';
import { getInitials } from './inbox3.utils';

interface Inbox3ForwardModalProps {
  message: Inbox3Message | null;
  chats: Inbox3Chat[];
  strings: Inbox3Strings;
  onClose: () => void;
  onForward: (targetChatId: string, message: Inbox3Message) => void;
}

export const Inbox3ForwardModal: React.FC<Inbox3ForwardModalProps> = ({
  message,
  chats,
  strings,
  onClose,
  onForward,
}) => {
  if (!message) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-xl bg-white dark:bg-[#202C33] shadow-xl border border-slate-200 dark:border-[#222E35] overflow-hidden">
        <div className="px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-[#222E35]">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
            <Forward size={16} className="text-[#008069] dark:text-[#00A884]" />
            <span>{strings.forwardTo}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X size={16} />
          </button>
        </div>
        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-[#222E35]">
          {chats.map(chat => (
            <button
              key={chat.id}
              type="button"
              onClick={() => {
                onForward(chat.id, message);
                onClose();
              }}
              className="w-full px-4 py-2.5 flex items-center gap-3 text-start hover:bg-slate-50 dark:hover:bg-[#2A3942] transition"
            >
              <div className="w-8 h-8 rounded-full bg-[#008069] dark:bg-[#00A884] text-white flex items-center justify-center text-xs font-bold shrink-0">
                {chat.isGroup ? <Users size={14} /> : getInitials(chat.name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                  {chat.name}
                </div>
                {chat.phone && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {chat.phone}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
