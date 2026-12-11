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
  UserRound,
  MoreVertical,
  X,
} from 'lucide-react';
import type { Inbox3Chat, Inbox3Filter, Inbox3Status } from './inbox3.types';
import type { Inbox3Strings } from './inbox3.i18n';
import { formatRelativeChatTime, getInitials } from './inbox3.utils';

interface Inbox3LeftRailProps {
  status: Inbox3Status;
  chats: Inbox3Chat[];
  activeChatId: string | null;
  search: string;
  filter: Inbox3Filter;
  strings: Inbox3Strings;
  onSearchChange: (val: string) => void;
  onFilterChange: (filter: Inbox3Filter) => void;
  onSelectChat: (chatId: string) => void;
  onRefresh: () => void;
  hasMoreChats?: boolean;
  isLoadingMoreChats?: boolean;
  onLoadMoreChats?: () => void;
}

export const Inbox3LeftRail: React.FC<Inbox3LeftRailProps> = ({
  status,
  chats,
  activeChatId,
  search,
  filter,
  strings,
  onSearchChange,
  onFilterChange,
  onSelectChat,
  onRefresh,
  hasMoreChats,
  isLoadingMoreChats,
  onLoadMoreChats,
}) => {
  const isConnected = status.connectionState === 'CONNECTED';

  const filters: Array<{ id: Inbox3Filter; label: string }> = [
    { id: 'all', label: strings.filterAll },
    { id: 'unread', label: strings.filterUnread },
    { id: 'groups', label: strings.filterGroups },
    { id: 'contacts', label: strings.filterContacts },
  ];

  const visibleChats = filter === 'contacts' ? chats.filter(c => !c.isGroup) : chats;

  return (
    <div className="flex shrink-0 h-full min-h-0">
      {/* WhatsApp Web Slim Far-Left Icon Rail */}
      <nav className="w-14 shrink-0 flex flex-col items-center justify-between py-3 bg-[#F0F2F5] dark:bg-[#202C33] border-e border-slate-200 dark:border-[#222E35]">
        <div className="flex flex-col items-center gap-2.5">
          <button
            type="button"
            title={strings.filterAll}
            onClick={() => onFilterChange('all')}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
              filter === 'all'
                ? 'bg-[#D9FDD3] dark:bg-[#005C4B] text-[#008069] dark:text-[#00A884]'
                : 'hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300'
            }`}
          >
            <MessageSquare size={20} />
          </button>
          <button
            type="button"
            title={strings.filterUnread}
            onClick={() => onFilterChange('unread')}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
              filter === 'unread'
                ? 'bg-[#D9FDD3] dark:bg-[#005C4B] text-[#008069] dark:text-[#00A884]'
                : 'hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300'
            }`}
          >
            <CircleDot size={20} />
          </button>
          <button
            type="button"
            title={strings.filterGroups}
            onClick={() => onFilterChange('groups')}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
              filter === 'groups'
                ? 'bg-[#D9FDD3] dark:bg-[#005C4B] text-[#008069] dark:text-[#00A884]'
                : 'hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Users size={20} />
          </button>
          <button
            type="button"
            title={strings.filterContacts}
            onClick={() => onFilterChange('contacts')}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition ${
              filter === 'contacts'
                ? 'bg-[#D9FDD3] dark:bg-[#005C4B] text-[#008069] dark:text-[#00A884]'
                : 'hover:bg-slate-200/70 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300'
            }`}
          >
            <UserRound size={20} />
          </button>
        </div>
        <div className="flex flex-col items-center gap-2">
          <div
            title={`${status.pushname ?? 'LocalAuth'} (${status.connectionState})`}
            className="relative w-9 h-9 rounded-full bg-[#008069] dark:bg-[#00A884] text-white flex items-center justify-center font-bold text-xs"
          >
            {getInitials(status.pushname ?? 'LocalAuth')}
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#F0F2F5] dark:border-[#202C33] ${
                isConnected ? 'bg-[#25D366]' : 'bg-amber-500'
              }`}
            />
          </div>
        </div>
      </nav>

      {/* Chat List Pane */}
      <aside className="w-[300px] md:w-[320px] shrink-0 h-full min-h-0 overflow-hidden flex flex-col border-e border-slate-200 dark:border-[#222E35] bg-white dark:bg-[#111B21]">
        {/* Top Header */}
        <div className="h-14 shrink-0 px-4 flex items-center justify-between bg-white dark:bg-[#111B21]">
          <div className="min-w-0 flex items-center gap-2.5">
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight">
              {strings.chatsTitle}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                isConnected
                  ? 'bg-[#D9FDD3] text-[#008069] dark:bg-[#005C4B] dark:text-[#25D366]'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isConnected ? 'bg-[#25D366]' : 'bg-amber-500'
                }`}
              />
              <span className="truncate">LocalAuth · {status.connectionState}</span>
            </span>
          </div>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onRefresh}
              title={strings.syncTitle}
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
        <div className="shrink-0 px-3 pb-2.5 pt-1 space-y-2 border-b border-slate-100 dark:border-[#222E35]">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F0F2F5] dark:bg-[#202C33]">
            <Search size={15} className="text-slate-500 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={e => onSearchChange(e.target.value)}
              placeholder={strings.searchPlaceholder}
              className="w-full bg-transparent text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {filters.map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => onFilterChange(f.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition ${
                  filter === f.id
                    ? 'bg-[#D9FDD3] text-[#008069] dark:bg-[#005C4B] dark:text-[#25D366]'
                    : 'bg-[#F0F2F5] text-slate-600 hover:bg-slate-200/70 dark:bg-[#202C33] dark:text-slate-300 dark:hover:bg-[#2A3942]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          {visibleChats.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              {strings.noChats}
            </div>
          ) : (
            visibleChats.map(chat => {
              const isActive = chat.id === activeChatId;
              const previewText = chat.lastMessagePreview || ' ';
              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => onSelectChat(chat.id)}
                  className={`w-full px-3 py-2.5 flex items-center gap-3 text-start border-b border-slate-100 dark:border-[#222E35]/60 transition ${
                    isActive
                      ? 'bg-[#F0F2F5] dark:bg-[#2A3942]'
                      : 'hover:bg-[#F5F6F6] dark:hover:bg-[#202C33]'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center font-semibold text-sm shrink-0 ${
                      chat.isGroup
                        ? 'bg-[#D9FDD3] text-[#008069] dark:bg-[#005C4B] dark:text-[#25D366]'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {chat.isGroup ? <Users size={18} /> : getInitials(chat.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {chat.name}
                      </span>
                      <span
                        className={`text-[11px] shrink-0 ${
                          chat.unreadCount > 0
                            ? 'text-[#008069] dark:text-[#25D366] font-semibold'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {formatRelativeChatTime(chat.timestamp, strings.yesterday)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <div className="flex items-center gap-1 min-w-0 text-xs text-slate-500 dark:text-slate-400">
                        {chat.lastMessageFromMe &&
                          (chat.lastMessageAck >= 2 ? (
                            <CheckCheck
                              size={14}
                              className={
                                chat.lastMessageAck >= 3
                                  ? 'text-[#53BDEB] shrink-0'
                                  : 'text-slate-400 shrink-0'
                              }
                            />
                          ) : (
                            <Check size={14} className="text-slate-400 shrink-0" />
                          ))}
                        <span className="truncate">
                          {chat.isGroup && chat.lastMessageFromMe
                            ? `${strings.youPrefix}: ${previewText}`
                            : previewText}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {chat.pinned && <Pin size={12} className="text-slate-400" />}
                        {chat.unreadCount > 0 && (
                          <span className="min-w-[19px] h-[19px] px-1.5 rounded-full bg-[#25D366] text-white text-[10px] font-bold flex items-center justify-center">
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
          {hasMoreChats && onLoadMoreChats && (
            <div className="p-3 flex justify-center">
              <button
                type="button"
                onClick={onLoadMoreChats}
                disabled={isLoadingMoreChats}
                className="px-4 py-1.5 rounded-full text-xs font-medium bg-[#F0F2F5] dark:bg-[#202C33] text-[#008069] dark:text-[#25D366] hover:bg-slate-200/80 dark:hover:bg-[#2A3942] disabled:opacity-50 transition"
              >
                {isLoadingMoreChats ? strings.loadingMore : strings.loadMoreChats}
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
