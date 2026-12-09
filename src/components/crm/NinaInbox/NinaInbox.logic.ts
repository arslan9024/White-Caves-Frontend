import { useState, useMemo, useCallback } from 'react';
import { SAMPLE_NINA_MESSAGES, type NinaMessageItem } from './NinaInbox.data';
import { classifyNinaIntent } from '../../../lib/codecs/ninaIntentRules.fp';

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

  const approveDraft = useCallback((id: string) => {
    setPendingApprovals(prev => prev.map(p => (p.id === id ? { ...p, approved: true } : p)));
  }, []);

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
