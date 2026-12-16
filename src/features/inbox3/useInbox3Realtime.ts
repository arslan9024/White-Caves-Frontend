import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import type { Inbox3Message, Inbox3Status } from './inbox3.types';
import type {
  LeadTierUpdatedPayload,
  LindaAckPayload,
  LindaPairingResetPayload,
} from './useInbox3Socket';

interface UseInbox3RealtimeOptions {
  apiBase: string;
  activeChatId: string | null;
  onRefreshChats: () => void;
  setMessages: React.Dispatch<React.SetStateAction<Inbox3Message[]>>;
  setStatus: React.Dispatch<React.SetStateAction<Inbox3Status>>;
  handleLeadTierUpdated: (payload: LeadTierUpdatedPayload) => void;
  handleAck: (payload: LindaAckPayload) => void;
  handlePairingReset: (payload: LindaPairingResetPayload) => void;
  handleSessionReady: (payload: LindaPairingResetPayload) => void;
}

export function useInbox3Realtime({
  apiBase,
  activeChatId,
  onRefreshChats,
  setMessages,
  setStatus,
  handleLeadTierUpdated,
  handleAck,
  handlePairingReset,
  handleSessionReady,
}: UseInbox3RealtimeOptions) {
  const activeChatIdRef = useRef(activeChatId);
  const onRefreshChatsRef = useRef(onRefreshChats);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
    onRefreshChatsRef.current = onRefreshChats;
  }, [activeChatId, onRefreshChats]);

  useEffect(() => {
    const socket = io(apiBase || window.location.origin, { transports: ['polling', 'websocket'] });
    const onNewMessage = (msg: Inbox3Message) => {
      if (msg.chatId === activeChatIdRef.current) {
        setMessages(prev => (prev.some(m => m.id === msg.id) ? prev : [...prev, msg]));
      }
      onRefreshChatsRef.current();
    };
    const onMessageAck = (ackEvent: {
      id: string;
      chatId: string;
      ack: 0 | 1 | 2 | 3 | 4;
      ackLabel: Inbox3Message['ackLabel'];
    }) => {
      if (ackEvent.chatId === activeChatIdRef.current) {
        setMessages(prev =>
          prev.map(m =>
            m.id === ackEvent.id ? { ...m, ack: ackEvent.ack, ackLabel: ackEvent.ackLabel } : m
          )
        );
      }
    };
    const onWhatsappStatus = (nextStatus: Partial<Inbox3Status>) => {
      setStatus(prev => ({ ...prev, ...nextStatus }));
    };
    const onWhatsappQr = (payload: { qrCode?: string | null }) => {
      setStatus(prev => ({
        ...prev,
        connectionState: 'QR_REQUIRED',
        qrCode: payload?.qrCode ?? prev.qrCode,
      }));
    };

    socket.on('linda:lead-tier-updated', handleLeadTierUpdated);
    socket.on('linda:ack', handleAck);
    socket.on('linda:pairing-reset', handlePairingReset);
    socket.on('linda:session-ready', handleSessionReady);
    socket.on('inbox2:message:new', onNewMessage);
    socket.on('inbox2:message:ack', onMessageAck);
    socket.on('whatsapp:message:new', onNewMessage);
    socket.on('whatsapp:message:ack', onMessageAck);
    socket.on('whatsapp:status', onWhatsappStatus);
    socket.on('whatsapp:qr', onWhatsappQr);
    return () => {
      socket.disconnect();
    };
  }, [
    apiBase,
    setMessages,
    setStatus,
    handleLeadTierUpdated,
    handleAck,
    handlePairingReset,
    handleSessionReady,
  ]);
}
