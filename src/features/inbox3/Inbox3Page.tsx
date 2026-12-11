import React, { useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { Inbox3LeftRail } from './Inbox3LeftRail';
import { Inbox3ConversationPane } from './Inbox3ConversationPane';
import type { Inbox3Chat, Inbox3Filter, Inbox3Message, Inbox3Status } from './inbox3.types';

const RAW_API_BASE = import.meta.env.VITE_API_URL ?? '';
const API_BASE = RAW_API_BASE.replace(/\/api\/?$/, '').replace(/\/$/, '');

export const Inbox3Page: React.FC = () => {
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
      `${API_BASE}/api/whatsapp/master/chats?search=${encodeURIComponent(search)}&filter=${filter}`
    )
      .then(r => r.json())
      .then(chatsRes => {
        if (chatsRes?.success && Array.isArray(chatsRes.data)) setChats(chatsRes.data);
      })
      .catch(() => {});
  }, [search, filter]);

  useEffect(() => {
    void loadStatusAndChats();
  }, [loadStatusAndChats]);

  useEffect(() => {
    const socket = io(API_BASE || window.location.origin, { transports: ['websocket', 'polling'] });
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
    void fetch(`${API_BASE}/api/whatsapp/master/chats/${encodeURIComponent(activeChatId)}/messages`)
      .then(r => r.json())
      .then(res => {
        if (res?.success && Array.isArray(res.data)) setMessages(res.data);
      })
      .catch(() => {});
  }, [activeChatId]);

  const handleSend = async (quotedMessageId?: string) => {
    if (!activeChatId || !draft.trim()) return;
    const body = draft.trim();
    setDraft('');
    try {
      const res = await fetch(`${API_BASE}/api/whatsapp/master/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatId: activeChatId, body, quotedMessageId }),
      }).then(r => r.json());
      if (res?.success && res.data) {
        setMessages(prev => [...prev, res.data]);
      }
    } catch {
      setDraft(body);
    }
  };

  const activeChat = chats.find(c => c.id === activeChatId) ?? null;

  return (
    <div
      data-testid="inbox3-workspace"
      className="h-[calc(100vh-64px)] w-full flex overflow-hidden bg-[#EFEAE2] dark:bg-[#0B141A]"
    >
      <Inbox3LeftRail
        status={status}
        chats={chats}
        activeChatId={activeChatId}
        search={search}
        filter={filter}
        onSearchChange={setSearch}
        onFilterChange={setFilter}
        onSelectChat={setActiveChatId}
        onRefresh={() => void loadStatusAndChats()}
      />
      <Inbox3ConversationPane
        apiBase={API_BASE}
        chat={activeChat}
        messages={messages}
        draft={draft}
        onDraftChange={setDraft}
        onSend={quotedId => void handleSend(quotedId)}
      />
    </div>
  );
};
