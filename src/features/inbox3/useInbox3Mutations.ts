import { useMutation, useQueryClient } from '@tanstack/react-query';
import { executeApiFetch } from '../../hooks/api/apiFetchCore.fp';
import { inbox3Keys, type Inbox3AiDraft } from './useInbox3Queries';
import type { Inbox3Message, Inbox3PendingAttachment } from './inbox3.types';
import { fileToBase64 } from './inbox3.utils';
import { INBOX3_ENDPOINTS } from './inbox3.constants';

// @public-api
export interface SendMessageVars {
  chatId: string;
  body: string;
  quotedMessageId?: string;
  attachment?: Inbox3PendingAttachment | null;
  clientTempId: string;
}

// @public-api
export function useSendInbox3MessageMutation(
  apiBase: string,
  activeChatId: string | null,
  messageLimit: number
) {
  const queryClient = useQueryClient();
  const msgKey = inbox3Keys.messages(activeChatId, messageLimit);

  return useMutation({
    mutationFn: async (vars: SendMessageVars) => {
      let mediaPayload: { base64: string; mimetype: string; filename: string } | undefined;
      if (vars.attachment) {
        const base64 = await fileToBase64(vars.attachment.file);
        mediaPayload = {
          base64,
          mimetype: vars.attachment.file.type || 'application/octet-stream',
          filename: vars.attachment.file.name,
        };
      }
      const res = await executeApiFetch<{
        success?: boolean;
        data?: Inbox3Message;
        error?: string;
      }>({
        url: `${apiBase}${INBOX3_ENDPOINTS.MASTER_CHATS}/${encodeURIComponent(vars.chatId)}/messages`,
        method: 'POST',
        body: {
          text: vars.body,
          quotedMessageId: vars.quotedMessageId,
          media: mediaPayload,
          clientTempId: vars.clientTempId,
        },
        maxRetries: 0,
      });
      if (!res?.success) throw new Error(res?.error || 'Send failed');
      return res.data as Inbox3Message;
    },
    onMutate: async vars => {
      await queryClient.cancelQueries({ queryKey: msgKey });
      const previous = queryClient.getQueryData<Inbox3Message[]>(msgKey) ?? [];
      const optimisticMsg: Inbox3Message = {
        id: vars.clientTempId,
        clientTempId: vars.clientTempId,
        chatId: vars.chatId,
        fromMe: true,
        senderName: 'You',
        body: vars.body,
        type: vars.attachment ? vars.attachment.kind : 'chat',
        timestamp: Math.floor(Date.now() / 1000),
        ack: 0,
        ackLabel: 'PENDING',
        hasMedia: Boolean(vars.attachment),
        mediaUrl: vars.attachment?.previewUrl ?? null,
        reactions: [],
      } as unknown as Inbox3Message;
      queryClient.setQueryData<Inbox3Message[]>(msgKey, [...previous, optimisticMsg]);
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(msgKey, ctx.previous);
    },
    onSuccess: (serverMsg, vars) => {
      queryClient.setQueryData<Inbox3Message[]>(msgKey, (curr = []) =>
        curr.map(m =>
          m.id === vars.clientTempId || m.clientTempId === vars.clientTempId ? serverMsg : m
        )
      );
      void queryClient.invalidateQueries({ queryKey: ['inbox3', 'chats'] });
    },
  });
}

// @public-api
export function useReactInbox3MessageMutation(
  apiBase: string,
  activeChatId: string | null,
  messageLimit: number
) {
  const queryClient = useQueryClient();
  const msgKey = inbox3Keys.messages(activeChatId, messageLimit);

  return useMutation({
    mutationFn: async (vars: { messageId: string; emoji: string }) => {
      const res = await executeApiFetch<{ success?: boolean; data?: unknown; error?: string }>({
        url: `${apiBase}${INBOX3_ENDPOINTS.MASTER_MESSAGES_PREFIX}/${encodeURIComponent(vars.messageId)}/react`,
        method: 'POST',
        body: { emoji: vars.emoji },
        maxRetries: 0,
      });
      if (!res?.success) throw new Error(res?.error || 'React failed');
      return res.data;
    },
    onMutate: async vars => {
      await queryClient.cancelQueries({ queryKey: msgKey });
      const previous = queryClient.getQueryData<Inbox3Message[]>(msgKey) ?? [];
      queryClient.setQueryData<Inbox3Message[]>(msgKey, (curr = []) =>
        curr.map(m =>
          m.id === vars.messageId
            ? { ...m, reactions: [...(m.reactions ?? []), { emoji: vars.emoji, fromMe: true }] }
            : m
        )
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(msgKey, ctx.previous);
    },
  });
}

// @public-api
export function useForwardInbox3MessageMutation(apiBase: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { messageId: string; targetChatId: string }) => {
      const res = await executeApiFetch<{ success?: boolean; data?: unknown; error?: string }>({
        url: `${apiBase}${INBOX3_ENDPOINTS.MASTER_MESSAGES_PREFIX}/${encodeURIComponent(vars.messageId)}/forward`,
        method: 'POST',
        body: { targetChatId: vars.targetChatId },
        maxRetries: 0,
      });
      if (!res?.success) throw new Error(res?.error || 'Forward failed');
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['inbox3', 'chats'] });
    },
  });
}

// @public-api
export function useApproveInbox3DraftMutation(apiBase: string, activeChatId: string | null) {
  const queryClient = useQueryClient();
  const draftsKey = inbox3Keys.drafts(activeChatId);
  return useMutation({
    mutationFn: async (vars: { draftId: string; editedText?: string }) => {
      const res = await executeApiFetch<{ success?: boolean; data?: unknown; error?: string }>({
        url: `${apiBase}${INBOX3_ENDPOINTS.DRAFTS}/${encodeURIComponent(vars.draftId)}/approve`,
        method: 'POST',
        body: { text: vars.editedText },
        maxRetries: 0,
      });
      if (!res?.success) throw new Error(res?.error || 'Approve failed');
      return res.data;
    },
    onMutate: async vars => {
      await queryClient.cancelQueries({ queryKey: draftsKey });
      const previous = queryClient.getQueryData<Inbox3AiDraft[]>(draftsKey) ?? [];
      queryClient.setQueryData<Inbox3AiDraft[]>(draftsKey, prev =>
        (prev ?? []).filter(d => d.id !== vars.draftId)
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(draftsKey, ctx.previous);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: draftsKey });
      void queryClient.invalidateQueries({ queryKey: ['inbox3', 'messages'] });
    },
  });
}

// @public-api
export function useRejectInbox3DraftMutation(apiBase: string, activeChatId: string | null) {
  const queryClient = useQueryClient();
  const draftsKey = inbox3Keys.drafts(activeChatId);
  return useMutation({
    mutationFn: async (vars: { draftId: string; reason?: string }) => {
      const res = await executeApiFetch<{ success?: boolean; data?: unknown; error?: string }>({
        url: `${apiBase}${INBOX3_ENDPOINTS.DRAFTS}/${encodeURIComponent(vars.draftId)}/reject`,
        method: 'POST',
        body: { reason: vars.reason },
        maxRetries: 0,
      });
      if (!res?.success) throw new Error(res?.error || 'Reject failed');
      return res.data;
    },
    onMutate: async vars => {
      await queryClient.cancelQueries({ queryKey: draftsKey });
      const previous = queryClient.getQueryData<Inbox3AiDraft[]>(draftsKey) ?? [];
      queryClient.setQueryData<Inbox3AiDraft[]>(draftsKey, prev =>
        (prev ?? []).filter(d => d.id !== vars.draftId)
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(draftsKey, ctx.previous);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: draftsKey });
    },
  });
}
