import { useState, useMemo, useCallback, useEffect } from 'react';
import { io } from 'socket.io-client';
import { SAMPLE_NINA_MESSAGES, type NinaMessageItem } from './NinaInbox.data';
import { classifyNinaIntent } from '../../../lib/codecs/ninaIntentRules.fp';
import { buildLocalOrigin } from '../../../../shared/contracts/networkConfig.fp';

export interface PendingNinaApproval {
  id: string;
  phone: string;
  name: string;
  draftReply: string;
  timestamp: string;
  approved: boolean;
}

export function useNinaInbox() {
  const [messages] = useState<NinaMessageItem[]>(SAMPLE_NINA_MESSAGES);
  const [selectedMessage, setSelectedMessage] = useState<NinaMessageItem>(SAMPLE_NINA_MESSAGES[0]);
  const [activeTab, setActiveTab] = useState<'ALL' | 'AGENT_D2' | 'CAMPAIGNS'>('ALL');
  const [pendingApprovals, setPendingApprovals] = useState<PendingNinaApproval[]>([]);

  const addPendingApproval = useCallback((item: Omit<PendingNinaApproval, 'approved'>) => {
    setPendingApprovals(prev => [{ ...item, approved: false }, ...prev]);
  }, []);

  const approveDraft = useCallback(
    async (id: string) => {
      const target = pendingApprovals.find(p => p.id === id);
      setPendingApprovals(prev => prev.map(p => (p.id === id ? { ...p, approved: true } : p)));
      if (!target) return;
      const baseUrl = import.meta.env.VITE_API_URL || buildLocalOrigin('server');
      await fetch(`${baseUrl}/api/linda/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: target.phone, message: target.draftReply }),
      }).catch(() => {});
    },
    [pendingApprovals]
  );

  useEffect(() => {
    const baseUrl = import.meta.env.VITE_API_URL || buildLocalOrigin('server');
    const socket = io(baseUrl, { transports: ['websocket', 'polling'], reconnectionAttempts: 3 });
    socket.on(
      'linda:hot-lead',
      (payload: {
        id?: string;
        phone?: string;
        name?: string;
        inquiry?: string;
        timestamp?: string;
      }) => {
        if (!payload?.phone) return;
        addPendingApproval({
          id: payload.id || `lead-${Date.now()}`,
          phone: payload.phone,
          name: payload.name || payload.phone,
          draftReply: payload.inquiry || 'Status updated',
          timestamp: payload.timestamp || new Date().toISOString(),
        });
      }
    );
    return () => {
      socket.disconnect();
    };
  }, [addPendingApproval]);

  const classifiedMessages = useMemo(() => {
    return messages.map(msg => ({
      ...msg,
      intent: classifyNinaIntent(msg.text),
    }));
  }, [messages]);

  const filteredMessages = useMemo(() => {
    if (activeTab === 'AGENT_D2') {
      return classifiedMessages.filter(m => m.isAgentD2);
    }
    if (activeTab === 'CAMPAIGNS') {
      return classifiedMessages.filter(
        m => m.campaignSource && m.campaignSource !== 'Direct_WhatsApp'
      );
    }
    return classifiedMessages;
  }, [classifiedMessages, activeTab]);

  return {
    messages: filteredMessages,
    selectedMessage,
    setSelectedMessage,
    activeTab,
    setActiveTab,
    pendingApprovals,
    addPendingApproval,
    approveDraft,
  };
}
