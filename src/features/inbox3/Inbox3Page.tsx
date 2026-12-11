import React, { useEffect, useState, useCallback } from 'react';
import './Inbox3Page.css';
import { io } from 'socket.io-client';
import { useLanguage } from '../../context/LanguageContext';
import { Inbox3LeftRail } from './Inbox3LeftRail';
import { Inbox3ConversationPane } from './Inbox3ConversationPane';
import { useInbox3Socket } from './useInbox3Socket';
import { getInbox3Strings } from './inbox3.i18n';
import { fileToBase64 } from './inbox3.utils';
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
  const [chatLimit, setChatLimit] = useState(50);
  const [hasMoreChats, setHasMoreChats] = useState(false);
  const [isLoadingMoreChats, setIsLoadingMoreChats] = useState(false);
  const [messageLimit, setMessageLimit] = useState(50);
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
    fetch(`${API_BASE}/api/whatsapp/master/status`)
      .then(r => r.json())
      .then(statusRes => {
        if (statusRes?.success && statusRes.data) setStatus(statusRes.data);
      })
      .catch(() => {
        setStatus(prev => ({ ...prev, connectionState: 'DISCONNECTED' }));
      });

    fetch(
      `${API_BASE}/api/whatsapp/master/chats?search=${encodeURIComponent(search)}&filter=${filter}&limit=${chatLimit}`
    )
      .then(r => r.json())
      .then(chatsRes => {
        if (chatsRes?.success && Array.isArray(chatsRes.data)) {
          setChats(chatsRes.data);
          setHasMoreChats(chatsRes.data.length >= chatLimit && chatLimit < 500);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingMoreChats(false));
  }, [search, filter, chatLimit]);

  useEffect(() => {
    void loadStatusAndChats();
  }, [loadStatusAndChats]);

  useEffect(() => {
    const socket = io(API_BASE || window.location.origin, { transports: ['polling', 'websocket'] });
    socket.on('linda:lead-tier-updated', handleLeadTierUpdated);
    socket.on('linda:ack', handleAck);
    socket.on('linda:pairing-reset', handlePairingReset);
    socket.on('linda:session-ready', handleSessionReady);
    socket.on('inbox2:message:new', (msg: Inbox3Message) => {
      if (msg.chatId === activeChatId) {
        setMessages(prev => (prev.some(m => m.id === msg.id) ? prev : [...prev, msg]));
      }
      void loadStatusAndChats();
    });
    socket.on(
      'inbox2:message:ack',
      (ackEvent: {
        id: string;
        chatId: string;
        ack: 0 | 1 | 2 | 3 | 4;
        ackLabel: Inbox3Message['ackLabel'];
      }) => {
        if (ackEvent.chatId === activeChatId) {
          setMessages(prev =>
            prev.map(m =>
              m.id === ackEvent.id ? { ...m, ack: ackEvent.ack, ackLabel: ackEvent.ackLabel } : m
            )
          );
        }
      }
    );
    return () => {
      socket.disconnect();
    };
  }, [activeChatId, loadStatusAndChats]);

  useEffect(() => {
    if (!activeChatId) return;
    void fetch(
      `${API_BASE}/api/whatsapp/master/chats/${encodeURIComponent(activeChatId)}/messages?limit=${messageLimit}`
    )
      .then(r => r.json())
      .then(res => {
        if (res?.success && Array.isArray(res.data)) {
          setMessages(res.data);
          setHasMoreMessages(res.data.length >= messageLimit && messageLimit < 500);
        }
      })
      .catch(() => {})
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
      const res = await fetch(`${API_BASE}/api/whatsapp/master/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: activeChatId,
          body,
          quotedMessageId,
          mediaBase64,
          mediaMimetype: attachment?.file.type,
          mediaFilename: attachment?.file.name,
        }),
      }).then(r => r.json());
      if (res?.success && res.data) {
        setMessages(prev => prev.map(m => (m.id === tempId ? res.data : m)));
      } else {
        setMessages(prev => prev.filter(m => m.id !== tempId));
        setDraft(textPart);
      }
    } catch {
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
      const res = await fetch(`${API_BASE}/api/whatsapp/master/react`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId, emoji }),
      });
      if (!res.ok) {
        throw new Error('Failed to persist reaction');
      }
    } catch {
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
        const mediaRes = await fetch(
          `${API_BASE}/api/whatsapp/master/media/${encodeURIComponent(msg.id)}`
        );
        if (mediaRes.ok) {
          const blob = await mediaRes.blob();
          const bytes = new Uint8Array(await blob.arrayBuffer());
          let binary = '';
          for (let i = 0; i < bytes.length; i += 1) {
            binary += String.fromCharCode(bytes[i]);
          }
          mediaBase64 = btoa(binary);
          mediaMimetype = msg.media?.mimetype || blob.type || 'application/octet-stream';
          mediaFilename = msg.media?.filename ?? undefined;
        }
      }

      if (!msg.body && !mediaBase64) return;

      await fetch(`${API_BASE}/api/whatsapp/master/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: targetChatId,
          body: msg.body || undefined,
          mediaBase64,
          mediaMimetype,
          mediaFilename,
        }),
      });
      void loadStatusAndChats();
    } catch {
      // ignore forward failure
    }
  };

  const activeChat = chats.find(c => c.id === activeChatId) ?? null;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="inbox3-workspace"
      className="inbox3-workspace min-h-0 w-full max-w-full min-w-0 flex overflow-hidden bg-[#EFEAE2] dark:bg-[#0B141A]"
    >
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
  );
};
