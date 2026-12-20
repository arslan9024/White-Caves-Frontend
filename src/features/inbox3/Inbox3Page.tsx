import React, { useEffect, useState, useCallback } from 'react';
import { executeApiFetch } from '../../hooks/api/apiFetchCore.fp';
import './Inbox3Page.css';
import { useLanguage } from '../../context/LanguageContext';
import { Inbox3LeftRail } from './Inbox3LeftRail';
import { Inbox3ConversationPane } from './Inbox3ConversationPane';
import { Inbox3FleetStatusStrip } from './Inbox3FleetStatusStrip';
import { useInbox3Socket } from './useInbox3Socket';
import { useInbox3Realtime } from './useInbox3Realtime';
import { getInbox3Strings } from './inbox3.i18n';
import { fileToBase64 } from './inbox3.utils';
import { INBOX3_ENDPOINTS, INBOX3_LIMITS } from './inbox3.constants';
import type {
  Inbox3Chat,
  Inbox3Filter,
  Inbox3Message,
  Inbox3PendingAttachment,
  Inbox3Status,
} from './inbox3.types';

const RAW_API_BASE = import.meta.env.VITE_API_URL ?? '';
const API_BASE = RAW_API_BASE.replace(/\/api\/?$/, '').replace(/\/$/, '');

export const Inbox3Page: React.FC = () => {
  const { language } = useLanguage();
  const strings = getInbox3Strings(language);
  const isRtl = language === 'ar';

  const [status, setStatus] = useState<Inbox3Status>({
    connectionState: 'SYNCING',
    phoneNumber: null,
    pushname: null,
    platform: null,
    qrCode: null,
  });
  const [chats, setChats] = useState<Inbox3Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Inbox3Message[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Inbox3Filter>('all');
  const [draft, setDraft] = useState('');
  const [chatLimit, setChatLimit] = useState<number>(INBOX3_LIMITS.INITIAL_PAGE_SIZE);
  const [hasMoreChats, setHasMoreChats] = useState(false);
  const [isLoadingMoreChats, setIsLoadingMoreChats] = useState(false);
  const [messageLimit, setMessageLimit] = useState<number>(INBOX3_LIMITS.INITIAL_PAGE_SIZE);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [isLoadingMoreMessages, setIsLoadingMoreMessages] = useState(false);

  const {
    ackOverrides,
    disconnectedSims,
    handleLeadTierUpdated,
    handleAck,
    handlePairingReset,
    handleSessionReady,
  } = useInbox3Socket(activeChatId);

  const loadStatusAndChats = useCallback(async () => {
    executeApiFetch<{ success?: boolean; data?: Inbox3Status }>({
      url: `${API_BASE}${INBOX3_ENDPOINTS.MASTER_STATUS}`,
      method: 'GET',
      maxRetries: 0,
    })
      .then(statusRes => {
        if (statusRes?.success && statusRes.data) setStatus(statusRes.data);
      })
      .catch((err: unknown) => {
        console.warn('[Inbox3Page] status fetch failed:', err);
        setStatus(prev => ({ ...prev, connectionState: 'DISCONNECTED' }));
      });

    executeApiFetch<{ success?: boolean; data?: Inbox3Chat[] }>({
      url: `${API_BASE}${INBOX3_ENDPOINTS.MASTER_CHATS}`,
      method: 'GET',
      params: { search, filter, limit: chatLimit },
      maxRetries: 0,
    })
      .then(chatsRes => {
        if (chatsRes?.success && Array.isArray(chatsRes.data)) {
          setChats(chatsRes.data);
          setHasMoreChats(
            chatsRes.data.length >= chatLimit && chatLimit < INBOX3_LIMITS.MAX_PAGE_SIZE
          );
        }
      })
      .catch((err: unknown) => {
        console.warn('[Inbox3Page] chats fetch failed:', err);
      })
      .finally(() => setIsLoadingMoreChats(false));
  }, [search, filter, chatLimit]);

  useEffect(() => {
    void loadStatusAndChats();
  }, [loadStatusAndChats]);

  useInbox3Realtime({
    apiBase: API_BASE,
    activeChatId,
    messageLimit,
    handleLeadTierUpdated,
    handleAck,
    handlePairingReset,
    handleSessionReady,
  });

  useEffect(() => {
    if (!activeChatId) return;
    void executeApiFetch<{ success?: boolean; data?: Inbox3Message[] }>({
      url: `${API_BASE}${INBOX3_ENDPOINTS.MASTER_CHATS}/${encodeURIComponent(activeChatId)}/messages`,
      method: 'GET',
      params: { limit: messageLimit },
      maxRetries: 0,
    })
      .then(res => {
        if (res?.success && Array.isArray(res.data)) {
          setMessages(res.data);
          setHasMoreMessages(
            res.data.length >= messageLimit && messageLimit < INBOX3_LIMITS.MAX_PAGE_SIZE
          );
        }
      })
      .catch((err: unknown) => {
        console.warn('[Inbox3Page] messages fetch failed:', err);
      })
      .finally(() => setIsLoadingMoreMessages(false));
  }, [activeChatId, messageLimit]);

  const handleSelectChat = (chatId: string) => {
    setMessageLimit(50);
    setActiveChatId(chatId);
  };

  const handleLoadMoreChats = () => {
    if (isLoadingMoreChats || chatLimit >= 500) return;
    setIsLoadingMoreChats(true);
    setChatLimit(prev => Math.min(prev + 50, 500));
  };

  const handleLoadMoreMessages = () => {
    if (isLoadingMoreMessages || messageLimit >= 500) return;
    setIsLoadingMoreMessages(true);
    setMessageLimit(prev => Math.min(prev + 50, 500));
  };

  const handleSend = async (
    quotedMessageId?: string,
    attachment?: Inbox3PendingAttachment | null
  ) => {
    if (!activeChatId || (!draft.trim() && !attachment)) return;
    const textPart = draft.trim();
    const body = attachment
      ? textPart
        ? `${textPart}\n[Attachment: ${attachment.file.name}]`
        : `[Attachment: ${attachment.file.name}]`
      : textPart;
    const tempId = `optimistic-${Date.now()}`;
    const optimisticMsg: Inbox3Message = {
      id: tempId,
      chatId: activeChatId,
      from: 'me',
      to: activeChatId,
      author: null,
      fromMe: true,
      body,
      timestamp: Math.floor(Date.now() / 1000),
      ack: 0,
      ackLabel: 'pending',
      hasQuotedMsg: Boolean(quotedMessageId),
      quotedMsg: null,
      media: {
        hasMedia: Boolean(attachment),
        type: attachment?.kind ?? 'chat',
        mimetype: attachment?.file.type ?? null,
        filename: attachment?.file.name ?? null,
        filesize: attachment?.file.size ?? null,
        duration: null,
      },
      isOptimistic: true,
    };
    setDraft('');
    setMessages(prev => [...prev, optimisticMsg]);
    try {
      const mediaBase64 = attachment ? await fileToBase64(attachment.file) : undefined;
      const res = await executeApiFetch<{ success?: boolean; data?: Inbox3Message }>({
        url: `${API_BASE}${INBOX3_ENDPOINTS.MASTER_SEND}`,
        method: 'POST',
        body: {
          chatId: activeChatId,
          body,
          quotedMessageId,
          mediaBase64,
          mediaMimetype: attachment?.file.type,
          mediaFilename: attachment?.file.name,
        },
        maxRetries: 0,
      });
      if (res?.success && res.data) {
        const sentMsg = res.data;
        setMessages(prev => prev.map(m => (m.id === tempId ? sentMsg : m)));
      } else {
        setMessages(prev => prev.filter(m => m.id !== tempId));
        setDraft(textPart);
      }
    } catch (err) {
      console.warn('[Inbox3Page] send message failed:', err);
      setMessages(prev => prev.filter(m => m.id !== tempId));
      setDraft(textPart);
    }
  };

  const handleReact = async (messageId: string, emoji: string) => {
    setMessages(prev =>
      prev.map(m =>
        m.id === messageId
          ? { ...m, reactions: [...(m.reactions ?? []), { emoji, fromMe: true }] }
          : m
      )
    );
    try {
      await executeApiFetch<unknown>({
        url: `${API_BASE}${INBOX3_ENDPOINTS.MASTER_REACT}`,
        method: 'POST',
        body: { messageId, emoji },
        maxRetries: 0,
      });
    } catch (err) {
      console.warn('[Inbox3Page] react message failed:', err);
      setMessages(prev =>
        prev.map(m =>
          m.id === messageId
            ? {
                ...m,
                reactions: (m.reactions ?? []).filter(
                  (r, idx, arr) => !(r.fromMe && r.emoji === emoji && idx === arr.length - 1)
                ),
              }
            : m
        )
      );
    }
  };

  const handleForward = async (targetChatId: string, msg: Inbox3Message) => {
    const hasMedia = Boolean(msg.media?.hasMedia);
    if (!msg.body && !hasMedia) return;
    try {
      let mediaBase64: string | undefined;
      let mediaMimetype: string | undefined;
      let mediaFilename: string | undefined;

      if (hasMedia) {
        try {
          const blob = await executeApiFetch<Blob>({
            url: `${API_BASE}${INBOX3_ENDPOINTS.MASTER_MEDIA_PREFIX}/${encodeURIComponent(msg.id)}`,
            method: 'GET',
            responseType: 'blob',
            maxRetries: 0,
          });
          const bytes = new Uint8Array(await blob.arrayBuffer());
          let binary = '';
          for (let i = 0; i < bytes.length; i += 1) {
            binary += String.fromCharCode(bytes[i]);
          }
          mediaBase64 = btoa(binary);
          mediaMimetype = msg.media?.mimetype || blob.type || 'application/octet-stream';
          mediaFilename = msg.media?.filename ?? undefined;
        } catch (err) {
          console.warn('[Inbox3Page] forward media fetch failed:', err);
        }
      }

      if (!msg.body && !mediaBase64) return;

      await executeApiFetch<unknown>({
        url: `${API_BASE}${INBOX3_ENDPOINTS.MASTER_SEND}`,
        method: 'POST',
        body: {
          chatId: targetChatId,
          body: msg.body || undefined,
          mediaBase64,
          mediaMimetype,
          mediaFilename,
        },
        maxRetries: 0,
      });
      void loadStatusAndChats();
    } catch (err) {
      console.warn('[Inbox3Page] forward message failed:', err);
    }
  };

  const activeChat = chats.find(c => c.id === activeChatId) ?? null;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="inbox3-workspace"
      className="inbox3-workspace min-h-0 w-full max-w-full min-w-0 flex flex-col overflow-hidden bg-[#EFEAE2] dark:bg-[#0B141A]"
    >
      <Inbox3FleetStatusStrip apiBase={API_BASE} />
      <div className="min-h-0 flex-1 flex overflow-hidden">
        <Inbox3LeftRail
          status={status}
          chats={chats}
          activeChatId={activeChatId}
          search={search}
          filter={filter}
          strings={strings}
          hasMoreChats={hasMoreChats}
          isLoadingMoreChats={isLoadingMoreChats}
          onSearchChange={val => {
            setChatLimit(50);
            setSearch(val);
          }}
          onFilterChange={nextFilter => {
            setChatLimit(50);
            setFilter(nextFilter);
          }}
          onSelectChat={handleSelectChat}
          onRefresh={() => void loadStatusAndChats()}
          onLoadMoreChats={handleLoadMoreChats}
        />
        <Inbox3ConversationPane
          apiBase={API_BASE}
          chat={activeChat}
          chats={chats}
          messages={messages}
          draft={draft}
          strings={strings}
          hasMoreMessages={hasMoreMessages}
          isLoadingMoreMessages={isLoadingMoreMessages}
          onDraftChange={setDraft}
          onSend={(quotedId, attachment) => void handleSend(quotedId, attachment)}
          onReact={handleReact}
          onForward={(targetChatId, msg) => void handleForward(targetChatId, msg)}
          onLoadMoreMessages={handleLoadMoreMessages}
        />
      </div>
    </div>
  );
};
