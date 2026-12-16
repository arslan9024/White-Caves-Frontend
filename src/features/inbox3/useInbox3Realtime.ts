import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { inbox3Keys, DEFAULT_INBOX3_STATUS } from './useInbox3Queries';
import type { Inbox3Message, Inbox3Status } from './inbox3.types';
import type {
  LeadTierUpdatedPayload,
  LindaAckPayload,
  LindaPairingResetPayload,
} from './useInbox3Socket';

interface UseInbox3RealtimeOptions {
  apiBase: string;
  activeChatId: string | null;
  messageLimit: number;
  handleLeadTierUpdated: (payload: LeadTierUpdatedPayload) => void;
  handleAck: (payload: LindaAckPayload) => void;
  handlePairingReset: (payload: LindaPairingResetPayload) => void;
  handleSessionReady: (payload: LindaPairingResetPayload) => void;
}

export function useInbox3Realtime({
  apiBase,
  activeChatId,
  messageLimit,
  handleLeadTierUpdated,
  handleAck,
  handlePairingReset,
  handleSessionReady,
}: UseInbox3RealtimeOptions) {
  const queryClient = useQueryClient();
  const activeChatIdRef = useRef(activeChatId);
  const messageLimitRef = useRef(messageLimit);

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
    messageLimitRef.current = messageLimit;
  }, [activeChatId, messageLimit]);

  useEffect(() => {
    const socket = io(apiBase || window.location.origin, { transports: ['polling', 'websocket'] });

    const onNewMessage = (msg: Inbox3Message & { clientTempId?: string }) => {
      if (msg.chatId === activeChatIdRef.current) {
        const msgKey = inbox3Keys.messages(msg.chatId, messageLimitRef.current);
        queryClient.setQueryData<Inbox3Message[]>(msgKey, (prev = []) => {
          const exists = prev.some(
            m => m.id === msg.id || (msg.clientTempId && m.clientTempId === msg.clientTempId)
          );
          if (exists) {
            return prev.map(m =>
              m.id === msg.id || (msg.clientTempId && m.clientTempId === msg.clientTempId) ? msg : m
            );
          }
          return [...prev, msg];
        });
      }
      void queryClient.invalidateQueries({ queryKey: ['inbox3', 'chats'] });
    };

    const onMessageAck = (ackEvent: {
      id: string;
      chatId: string;
      ack: 0 | 1 | 2 | 3 | 4;
      ackLabel: Inbox3Message['ackLabel'];
    }) => {
      if (ackEvent.chatId === activeChatIdRef.current) {
        const msgKey = inbox3Keys.messages(ackEvent.chatId, messageLimitRef.current);
        queryClient.setQueryData<Inbox3Message[]>(msgKey, (prev = []) =>
          prev.map(m =>
            m.id === ackEvent.id ? { ...m, ack: ackEvent.ack, ackLabel: ackEvent.ackLabel } : m
          )
        );
      }
    };

    const onWhatsappStatus = (nextStatus: Partial<Inbox3Status>) => {
      queryClient.setQueryData<Inbox3Status>(inbox3Keys.status(), prev => ({
        ...(prev ?? DEFAULT_INBOX3_STATUS),
        ...nextStatus,
      }));
    };

    const onWhatsappQr = (payload: { qrCode?: string | null }) => {
      queryClient.setQueryData<Inbox3Status>(inbox3Keys.status(), prev => ({
        ...(prev ?? DEFAULT_INBOX3_STATUS),
        connectionState: 'QR_REQUIRED',
        qrCode: payload?.qrCode ?? prev?.qrCode ?? null,
      }));
    };

    const onLeadTier = (payload: LeadTierUpdatedPayload) => {
      handleLeadTierUpdated(payload);
      void queryClient.invalidateQueries({ queryKey: ['inbox3', 'chats'] });
      void queryClient.invalidateQueries({ queryKey: ['inbox3', 'drafts'] });
    };

    socket.on('linda:lead-tier-updated', onLeadTier);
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
    queryClient,
    handleLeadTierUpdated,
    handleAck,
    handlePairingReset,
    handleSessionReady,
  ]);
}
