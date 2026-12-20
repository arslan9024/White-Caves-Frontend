import { useQuery } from '@tanstack/react-query';
import { executeApiFetch } from '../../hooks/api/apiFetchCore.fp';
import type { Inbox3Chat, Inbox3Filter, Inbox3Message, Inbox3Status } from './inbox3.types';
import { INBOX3_ENDPOINTS, INBOX3_TIMING } from './inbox3.constants';

export interface Inbox3AiDraft {
  readonly id: string;
  readonly chatId: string;
  readonly aiEmployee: string;
  readonly draftText: string;
  readonly status: 'PENDING' | 'APPROVED' | 'REJECTED';
  readonly createdAt: string;
}

export const inbox3Keys = {
  all: ['inbox3'] as const,
  status: () => ['inbox3', 'status'] as const,
  chats: (search: string, filter: Inbox3Filter, limit: number) =>
    ['inbox3', 'chats', search, filter, limit] as const,
  messages: (chatId: string | null, limit: number) =>
    ['inbox3', 'messages', chatId, limit] as const,
  drafts: (chatId: string | null) => ['inbox3', 'drafts', chatId ?? 'all'] as const,
};

export const DEFAULT_INBOX3_STATUS: Inbox3Status = {
  connectionState: 'SYNCING',
  phoneNumber: null,
  pushname: null,
  platform: null,
  qrCode: null,
};

// @public-api
export function useInbox3StatusQuery(apiBase: string) {
  return useQuery<Inbox3Status>({
    queryKey: inbox3Keys.status(),
    queryFn: async () => {
      const res = await executeApiFetch<{ success?: boolean; data?: Inbox3Status }>({
        url: `${apiBase}${INBOX3_ENDPOINTS.MASTER_STATUS}`,
        method: 'GET',
      });
      if (res?.success && res.data) return res.data as Inbox3Status;
      return { ...DEFAULT_INBOX3_STATUS, connectionState: 'DISCONNECTED' };
    },
    staleTime: INBOX3_TIMING.STATUS_STALE_TIME_MS,
  });
}

// @public-api
export function useInbox3ChatsQuery(
  apiBase: string,
  search: string,
  filter: Inbox3Filter,
  chatLimit: number
) {
  return useQuery<Inbox3Chat[]>({
    queryKey: inbox3Keys.chats(search, filter, chatLimit),
    queryFn: async () => {
      const url = `${apiBase}${INBOX3_ENDPOINTS.MASTER_CHATS}?search=${encodeURIComponent(search)}&filter=${filter}&limit=${chatLimit}`;
      const res = await executeApiFetch<{ success?: boolean; data?: Inbox3Chat[] }>({
        url,
        method: 'GET',
      });
      return res?.success && Array.isArray(res.data) ? (res.data as Inbox3Chat[]) : [];
    },
    staleTime: INBOX3_TIMING.CHATS_STALE_TIME_MS,
  });
}

// @public-api
export function useInbox3MessagesQuery(
  apiBase: string,
  activeChatId: string | null,
  messageLimit: number
) {
  return useQuery<Inbox3Message[]>({
    queryKey: inbox3Keys.messages(activeChatId, messageLimit),
    enabled: Boolean(activeChatId),
    queryFn: async () => {
      if (!activeChatId) return [];
      const url = `${apiBase}${INBOX3_ENDPOINTS.MASTER_CHATS}/${encodeURIComponent(activeChatId)}/messages?limit=${messageLimit}`;
      const res = await fetch(url).then(r => r.json());
      return res?.success && Array.isArray(res.data) ? (res.data as Inbox3Message[]) : [];
    },
    staleTime: INBOX3_TIMING.MESSAGES_STALE_TIME_MS,
  });
}

// @public-api
export function useInbox3DraftsQuery(apiBase: string, activeChatId: string | null) {
  return useQuery<Inbox3AiDraft[]>({
    queryKey: inbox3Keys.drafts(activeChatId),
    enabled: Boolean(activeChatId),
    queryFn: async () => {
      const qs = activeChatId ? `?chatId=${encodeURIComponent(activeChatId)}` : '';
      const res = await fetch(`${apiBase}${INBOX3_ENDPOINTS.DRAFTS}${qs}`).then(r => r.json());
      return res?.success && Array.isArray(res.data) ? (res.data as Inbox3AiDraft[]) : [];
    },
    staleTime: INBOX3_TIMING.DRAFTS_STALE_TIME_MS,
  });
}
