import React from 'react';
import {
  Search,
  RefreshCw,
  Pin,
  Check,
  CheckCheck,
  MessageSquare,
  CircleDot,
  Users,
  MoreVertical,
} from 'lucide-react';
import type { Inbox3Chat, Inbox3Filter, Inbox3Status } from './inbox3.types';

interface Inbox3LeftRailProps {
  status: Inbox3Status;
  chats: Inbox3Chat[];
  activeChatId: string | null;
  search: string;
  filter: Inbox3Filter;
  onSearchChange: (val: string) => void;
  onFilterChange: (filter: Inbox3Filter) => void;
  onSelectChat: (chatId: string) => void;
  onRefresh: () => void;
}

const FILTERS: Array<{ id: Inbox3Filter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'groups', label: 'Groups' },
];

function formatChatTime(ts: number): string {
  if (!ts) return '';
  const date = new Date(ts * 1000);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const Inbox3LeftRail: React.FC<Inbox3LeftRailProps> = ({
  status,
  chats,
  activeChatId,
  search,
  filter,
  onSearchChange,
  onFilterChange,
  onSelectChat,
  onRefresh,
}) => {
  const isConnected = status.connectionState === 'CONNECTED';

  return (
    <div className="flex shrink-0 h-full">
      {/* WhatsApp Web Slim Far-Left Icon Rail */}
      <nav className="w-14 shrink-0 flex flex-col items-center justify-between py-3 bg-[#F0F2F5] dark:bg-[#202C33] border-r border-slate-200 dark:border-[#222E35]">
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            title="Chats"
            onClick={() => onFilterChange('all')}
            className="w-10 h-10 rounded-full bg-[#D9FDD3] dark:bg-[#005C4B] text-[#008069] dark:text-[#00A884] flex items-center justify-center"
          >
            <MessageSquare size={20} />
          </button>
          <button
            type="button"
            title="Unread"
            onClick={() => onFilterChange('unread')}
            className="w-10 h-10 rounded-full hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center"
          >
            <CircleDot size={20} />
          </button>
          <button
            type="button"
            title="Groups"
            onClick={() => onFilterChange('groups')}
            className="w-10 h-10 rounded-full hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300 flex items-center justify-center"
          >
            <Users size={20} />
          </button>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div
            title={`${status.pushname ?? 'Master LocalAuth'} (${status.connectionState})`}
            className="relative w-9 h-9 rounded-full bg-[#008069] dark:bg-[#00A884] text-white flex items-center justify-center font-bold text-sm"
          >
            {status.pushname?.charAt(0)?.toUpperCase() ?? 'L'}
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#F0F2F5] dark:border-[#202C33] ${
                isConnected ? 'bg-[#25D366]' : 'bg-amber-500'
              }`}
            />
          </div>
        </div>
      </nav>

      {/* Chat List Pane */}
      <aside className="w-[320px] md:w-[360px] shrink-0 flex flex-col border-r border-slate-200 dark:border-[#222E35] bg-white dark:bg-[#111B21]">
        {/* Top Header */}
        <div className="h-14 px-4 flex items-center justify-between bg-white dark:bg-[#111B21]">
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight">
              Chats
            </h1>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span
                className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-[#25D366]' : 'bg-amber-500'}`}
              />
              <span className="truncate">
                {status.pushname ?? 'LocalAuth'} · {status.connectionState}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onRefresh}
              title="Sync LocalAuth Chats"
              className="p-2 rounded-full hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300"
            >
              <RefreshCw size={17} />
            </button>
            <button
              type="button"
              title="Menu"
              className="p-2 rounded-full hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300"
            >
              <MoreVertical size={17} />
            </button>
          </div>
        </div>

        {/* Search & Filter Chips */}
        <div className="p-2.5 space-y-2 border-b border-slate-100 dark:border-[#222E35]">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F0F2F5] dark:bg-[#202C33]">
            <Search size={15} className="text-slate-500 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={e => onSearchChange(e.target.value)}
              placeholder="Search or start new chat"
              className="w-full bg-transparent text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {FILTERS.map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => onFilterChange(f.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition ${
                  filter === f.id
                    ? 'bg-[#D9FDD3] text-[#008069] dark:bg-[#005C4B] dark:text-[#00A884]'
                    : 'bg-[#F0F2F5] text-slate-600 dark:bg-[#202C33] dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {chats.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No chats found in LocalAuth session.
            </div>
          ) : (
            chats.map(chat => {
              const isActive = chat.id === activeChatId;
              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => onSelectChat(chat.id)}
                  className={`w-full px-3 py-2.5 flex items-center gap-3 text-left border-b border-slate-100 dark:border-[#222E35]/60 transition ${
                    isActive
                      ? 'bg-[#F0F2F5] dark:bg-[#2A3942]'
                      : 'hover:bg-[#F5F6F6] dark:hover:bg-[#202C33]'
                  }`}
                >
                  <div className="w-11 h-11 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-semibold text-sm shrink-0">
                    {chat.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {chat.name}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                        {formatChatTime(chat.timestamp)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <div className="flex items-center gap-1 min-w-0 text-xs text-slate-500 dark:text-slate-400">
                        {chat.lastMessageFromMe &&
                          (chat.lastMessageAck >= 2 ? (
                            <CheckCheck
                              size={14}
                              className={
                                chat.lastMessageAck >= 3 ? 'text-[#53BDEB]' : 'text-slate-400'
                              }
                            />
                          ) : (
                            <Check size={14} className="text-slate-400" />
                          ))}
                        <span className="truncate">{chat.lastMessagePreview || ' '}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {chat.pinned && <Pin size={12} className="text-slate-400" />}
                        {chat.unreadCount > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#25D366] text-white text-[10px] font-bold flex items-center justify-center">
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
