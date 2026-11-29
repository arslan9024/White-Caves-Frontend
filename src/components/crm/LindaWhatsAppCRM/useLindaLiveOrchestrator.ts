// FILE: src/components/crm/LindaWhatsAppCRM/useLindaLiveOrchestrator.ts
/**
 * White Caves Real Estate LLC - Linda Live WhatsApp Web Orchestrator Hook
 * Standard: AEGIS Single Purpose File Law (< 350 lines, AEG-042)
 */

import { useState, useMemo, useCallback } from 'react';
import { apiClient } from '../../../utils/apiClient';
import type { LindaConversationItem } from './LindaWhatsAppCRM.data';
import type { ChatMessage } from './LindaChatThreadPane';
import { useLindaAccountAutoload } from './useLindaAccountAutoload';
import { useLindaLiveHistory } from './useLindaLiveHistory';
import { useLindaLiveSocket } from './useLindaLiveSocket';

export function autoRouteAccountForStage(stage: number | string): string {
  const numericStage =
    typeof stage === 'number' ? stage : parseInt(String(stage).replace(/\D/g, ''), 10) || 0;
  // Stage 2+ (Landlord Replied -> Closer Handoff -> Form A/B -> Concluded) routes to Primary Master
  if (numericStage >= 2) {
    return '+971505760056';
  }
  return '+971589969886';
}

export interface UseLindaLiveOrchestratorProps {
  conversations: LindaConversationItem[];
  onSendMessage?: (convId: string, text: string) => void;
  onAutoReplyWithAI?: (conv: LindaConversationItem) => void;
}

export function useLindaLiveOrchestrator({
  conversations,
  onSendMessage,
  onAutoReplyWithAI,
}: UseLindaLiveOrchestratorProps) {
  const [selectedConvId, setSelectedConvId] = useState<string>(conversations[0]?.id || 'conv-1');
  const [chatTypeFilter, setChatTypeFilter] = useState<
    'all' | 'landlords' | 'campaign' | 'direct' | 'groups'
  >('all');
  const [unreadOnly, setUnreadOnly] = useState<boolean>(false);
  const [showContextPane, setShowContextPane] = useState<boolean>(true);
  const [searchFilter, setSearchFilter] = useState('');
  const [inputMessage, setInputMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({});
  const [unreadOverrides, setUnreadOverrides] = useState<Record<string, number>>({});
  const [showLinkModal, setShowLinkModal] = useState<boolean>(false);
  const [isAiComposing, setIsAiComposing] = useState<boolean>(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const {
    selectedAccount,
    setSelectedAccount,
    accountOptions,
    accountConversations,
    refreshStatuses,
    isLoadingAccount,
  } = useLindaAccountAutoload(conversations, selectedConvId, setSelectedConvId);

  const activePoolConversations = useMemo(() => {
    const base =
      selectedAccount !== 'ALL' && accountConversations[selectedAccount]
        ? accountConversations[selectedAccount]
        : conversations;
    if (Object.keys(unreadOverrides).length === 0) return base;
    return base.map(c =>
      unreadOverrides[c.id] !== undefined ? { ...c, unreadCount: unreadOverrides[c.id] } : c
    );
  }, [conversations, selectedAccount, accountConversations, unreadOverrides]);

  const selectedConv = useMemo(
    () =>
      activePoolConversations.find(c => c.id === selectedConvId) ||
      activePoolConversations[0] ||
      conversations[0],
    [activePoolConversations, selectedConvId, conversations]
  );

  const handleIncrementUnread = useCallback((convId: string) => {
    setUnreadOverrides(prev => ({ ...prev, [convId]: (prev[convId] || 0) + 1 }));
  }, []);

  const handleSelectConversation = useCallback((convId: string) => {
    setSelectedConvId(convId);
    setUnreadOverrides(prev => {
      if (!prev[convId]) return prev;
      const next = { ...prev };
      delete next[convId];
      return next;
    });
  }, []);

  const [hotLeadTags, setHotLeadTags] = useState<Record<string, { tag: string; inquiry: string }>>(
    {}
  );

  const handleHotLeadReceived = useCallback(
    (lead: { phone: string; category: string; inquiry: string; unit?: string }) => {
      const digits = lead.phone.replace(/\D/g, '');
      const tag = lead.category.replace(/_/g, ' ');
      setHotLeadTags(prev => ({ ...prev, [digits]: { tag, inquiry: lead.inquiry } }));
    },
    []
  );

  useLindaLiveHistory(selectedConv, selectedAccount, setChatMessages);
  useLindaLiveSocket(setChatMessages, selectedConvId, handleIncrementUnread, handleHotLeadReceived);

  const enrichedConversations = useMemo(() => {
    if (Object.keys(hotLeadTags).length === 0) return activePoolConversations;
    return activePoolConversations.map(c => {
      const d = c.phone.replace(/\D/g, '');
      if (hotLeadTags[d]) {
        return {
          ...c,
          campaignTag: hotLeadTags[d].tag,
          isCampaignLead: true,
          sentiment: 'URGENT' as const,
        };
      }
      return c;
    });
  }, [activePoolConversations, hotLeadTags]);

  const filteredConversations = useMemo(() => {
    return enrichedConversations.filter(c => {
      if (searchFilter) {
        const q = searchFilter.toLowerCase();
        const matches =
          c.contactName?.toLowerCase().includes(q) ||
          c.phone?.toLowerCase().includes(q) ||
          c.lastMessage?.toLowerCase().includes(q) ||
          c.unit?.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (selectedAccount !== 'ALL') {
        const cAcc = (c as LindaConversationItem & { accountPhone?: string }).accountPhone;
        if (cAcc && cAcc !== selectedAccount && !selectedAccount.includes(cAcc)) return false;
      }
      if (chatTypeFilter === 'landlords') {
        const isLandlord =
          c.intent === 'LANDLORD_ACQUISITION' ||
          c.intent === 'EJARI_RENEWAL' ||
          c.intent === 'PROPERTY_MGMT' ||
          c.intent === 'RENT' ||
          c.contactName?.toLowerCase().includes('owner') ||
          c.contactName?.toLowerCase().includes('landlord');
        if (!isLandlord) return false;
      }
      if (chatTypeFilter === 'campaign' && !c.isCampaignLead) return false;
      if (chatTypeFilter === 'direct' && c.isGroup) return false;
      if (chatTypeFilter === 'groups' && !c.isGroup) return false;
      if (unreadOnly && (!c.unreadCount || c.unreadCount <= 0)) return false;
      return true;
    });
  }, [activePoolConversations, searchFilter, selectedAccount, chatTypeFilter, unreadOnly]);

  const activeMessages = useMemo(() => {
    if (selectedConv && chatMessages[selectedConv.id]) {
      return chatMessages[selectedConv.id];
    }
    return [
      {
        id: 'seed-1',
        sender: 'client' as const,
        text: `Hi Linda, inquiry regarding ${selectedConv?.unit || 'WC-LUX-402'}. Is this available?`,
        timestamp: '10:41 AM',
      },
      {
        id: 'seed-2',
        sender: 'bot' as const,
        text: `Hello ${selectedConv?.contactName || 'Valued Client'}! Yes, ${selectedConv?.unit || 'Unit 402'} is available. DLD documents ready.`,
        timestamp: '10:42 AM',
        status: 'read' as const,
      },
    ];
  }, [selectedConv, chatMessages]);

  const handleSend = useCallback(() => {
    if (!inputMessage.trim() || !selectedConv) return;
    const textToSend = inputMessage.trim();
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'agent',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent',
    };

    setChatMessages(prev => ({
      ...prev,
      [selectedConv.id]: [...(prev[selectedConv.id] || activeMessages), newMsg],
    }));
    setInputMessage('');
    onSendMessage?.(selectedConv.id, textToSend);

    if (textToSend.startsWith('/')) {
      apiClient
        .post('/leasing/linda/slash', {
          command: textToSend,
          conversationId: selectedConv.id,
        })
        .then((res: unknown) => {
          const json = res as { data?: { replyText?: string } };
          if (json?.data?.replyText) {
            const botMsg: ChatMessage = {
              id: `slash-${Date.now()}`,
              sender: 'bot',
              text: json.data.replyText,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: 'read',
            };
            setChatMessages(prev => ({
              ...prev,
              [selectedConv.id]: [...(prev[selectedConv.id] || []), botMsg],
            }));
          }
        })
        .catch(() => {});
      return;
    }

    setSendError(null);
    apiClient
      .post(`/linda/send/${encodeURIComponent(selectedConv.id)}`, {
        phoneNumber: selectedConv.phone || selectedConv.id,
        message: textToSend,
        accountPhone: selectedAccount !== 'ALL' ? selectedAccount : undefined,
      })
      .then((res: unknown) => {
        const json = res as { success?: boolean; error?: string };
        if (json && json.success === false) {
          setSendError(json.error || 'Message failed — WhatsApp SIM may be offline.');
        }
      })
      .catch((err: unknown) => {
        setSendError(
          err instanceof Error
            ? err.message
            : 'Delivery failed — ensure the selected WhatsApp SIM is paired and connected.'
        );
      });
  }, [inputMessage, selectedConv, activeMessages, onSendMessage, selectedAccount]);

  const handleAiDraft = useCallback(
    (lang: 'EN' | 'AR' = 'EN') => {
      if (!selectedConv) return;
      setIsAiComposing(true);
      onAutoReplyWithAI?.(selectedConv);
      const aiDraft =
        lang === 'AR'
          ? `مرحباً بك ${selectedConv.contactName || ''}. وايت كيفز العقارية الفاخرة استلمت استفسارك حول ${selectedConv.cluster || 'داماك هيلز 2'}. تفضل بزيارة https://whitecaves.ae لحجز موعد معاينة مع أرسلان مالك.`
          : `Thank you ${selectedConv.contactName}. White Caves Luxury Desk has reviewed your ${selectedConv.cluster || 'DAMAC Hills 2'} inquiry. Visit https://whitecaves.ae to book a private viewing with Arslan Malik.`;

      setInputMessage(aiDraft);
      setTimeout(() => {
        setIsAiComposing(false);
      }, 450);
    },
    [selectedConv, onAutoReplyWithAI]
  );

  const handleHumanTakeover = useCallback(() => {
    if (!selectedConv) return;
    apiClient
      .post('/leasing/linda/takeover', { conversationId: selectedConv.id, active: true })
      .then((res: unknown) => {
        const json = res as { data?: { expiresAt?: string } };
        const noticeMsg: ChatMessage = {
          id: `takeover-${Date.now()}`,
          sender: 'agent',
          text: `🛡️ 30-Minute Human Takeover Active until ${new Date(
            json?.data?.expiresAt || Date.now() + 1800000
          ).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}. Linda automated bot replies are paused on this thread.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'read',
        };
        setChatMessages(prev => ({
          ...prev,
          [selectedConv.id]: [...(prev[selectedConv.id] || activeMessages), noticeMsg],
        }));
      })
      .catch(() => {});
  }, [selectedConv, activeMessages]);

  const handleLinkSuccess = useCallback(
    (newPhone: string) => {
      setSelectedAccount(newPhone);
      void refreshStatuses();
    },
    [setSelectedAccount, refreshStatuses]
  );

  const unreadTotal = useMemo(
    () => activePoolConversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0),
    [activePoolConversations]
  );

  return {
    selectedConvId,
    setSelectedConvId: handleSelectConversation,
    chatTypeFilter,
    setChatTypeFilter,
    unreadOnly,
    setUnreadOnly,
    showContextPane,
    setShowContextPane,
    searchFilter,
    setSearchFilter,
    inputMessage,
    setInputMessage,
    showLinkModal,
    setShowLinkModal,
    isAiComposing,
    sendError,
    setSendError,
    selectedAccount,
    setSelectedAccount,
    accountOptions,
    isLoadingAccount,
    selectedConv,
    filteredConversations,
    activeMessages,
    unreadTotal,
    handleSend,
    handleAiDraft,
    handleHumanTakeover,
    handleLinkSuccess,
  };
}
