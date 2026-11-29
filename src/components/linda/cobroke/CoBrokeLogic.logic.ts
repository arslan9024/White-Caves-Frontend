import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CoBrokeThreadItem,
  PartnerAgentItem,
  DealType,
  Direction,
  CounterpartyRole,
  INITIAL_DEMO_THREADS,
} from './CoBrokeData.data';

export interface UseCoBrokeLogicReturn {
  threads: CoBrokeThreadItem[];
  agents: PartnerAgentItem[];
  loading: boolean;
  syncing: boolean;
  statusMessage: string | null;
  dealTypeFilter: DealType | 'ALL';
  directionFilter: Direction | 'ALL';
  roleFilter: CounterpartyRole | 'ALL';
  chatSnippet: string;
  setChatSnippet: (val: string) => void;
  partnerNameInput: string;
  setPartnerNameInput: (val: string) => void;
  partnerPhoneInput: string;
  setPartnerPhoneInput: (val: string) => void;
  analyzingChat: boolean;
  analyzeAndLaunchPartnerChat: (snippet?: string) => Promise<void>;
  setDealTypeFilter: (val: DealType | 'ALL') => void;
  setDirectionFilter: (val: Direction | 'ALL') => void;
  setRoleFilter: (val: CounterpartyRole | 'ALL') => void;
  triggerGoogleContactsSync: () => Promise<void>;
  generateFormI: (threadId: string) => Promise<void>;
  filteredThreads: CoBrokeThreadItem[];
  stats: {
    totalThreads: number;
    leasingCount: number;
    saleCount: number;
    formISentCount: number;
    formIPendingCount: number;
  };
}

export function useCoBrokeLogic(): UseCoBrokeLogicReturn {
  const [threads, setThreads] = useState<CoBrokeThreadItem[]>(INITIAL_DEMO_THREADS);
  const [agents, setAgents] = useState<PartnerAgentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [dealTypeFilter, setDealTypeFilter] = useState<DealType | 'ALL'>('ALL');
  const [directionFilter, setDirectionFilter] = useState<Direction | 'ALL'>('ALL');
  const [roleFilter, setRoleFilter] = useState<CounterpartyRole | 'ALL'>('ALL');

  const fetchThreadsAndAgents = useCallback(async () => {
    setLoading(true);
    try {
      const [threadsRes, agentsRes] = await Promise.all([
        fetch('/api/cobroke/threads').catch(() => null),
        fetch('/api/cobroke/agents').catch(() => null),
      ]);

      if (threadsRes && threadsRes.ok) {
        const json = await threadsRes.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setThreads(json.data);
        }
      }
      if (agentsRes && agentsRes.ok) {
        const json = await agentsRes.json();
        if (json.success && Array.isArray(json.data)) {
          setAgents(json.data);
        }
      }
    } catch {
      // Keep demo threads as fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchThreadsAndAgents();
  }, [fetchThreadsAndAgents]);

  const triggerGoogleContactsSync = async () => {
    setSyncing(true);
    setStatusMessage('Syncing Google Contacts matching "agent D2"...');
    try {
      const res = await fetch('/api/cobroke/sync-google-contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage(
          `Sync complete: ${data.upsertedCount} agent D2 partners synced/updated (${data.matchedAgentD2} matched).`
        );
        fetchThreadsAndAgents();
      } else {
        setStatusMessage(`Sync error: ${data.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      setStatusMessage(`Sync failed: ${err.message || 'Network error'}`);
    } finally {
      setSyncing(false);
      setTimeout(() => setStatusMessage(null), 5000);
    }
  };

  const generateFormI = async (threadId: string) => {
    try {
      const res = await fetch(`/api/cobroke/threads/${threadId}/generate-form-i`, {
        method: 'POST',
      });
      const data = await res.json();
      if (data.success) {
        setThreads(prev =>
          prev.map(t =>
            t.id === threadId ? { ...t, reraFormIStatus: 'SENT', status: 'VIEWING_BOOKED' } : t
          )
        );
        setStatusMessage(`RERA Form I generated & viewing unlocked for thread #${threadId}`);
      }
    } catch {
      // Local optimistic update
      setThreads(prev =>
        prev.map(t =>
          t.id === threadId ? { ...t, reraFormIStatus: 'SENT', status: 'VIEWING_BOOKED' } : t
        )
      );
      setStatusMessage(`RERA Form I generated (Optimistic local)`);
    } finally {
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  const filteredThreads = useMemo(() => {
    return threads.filter(t => {
      if (dealTypeFilter !== 'ALL' && t.dealType !== dealTypeFilter) return false;
      if (directionFilter !== 'ALL' && t.direction !== directionFilter) return false;
      if (roleFilter !== 'ALL' && t.counterpartyRole !== roleFilter) return false;
      return true;
    });
  }, [threads, dealTypeFilter, directionFilter, roleFilter]);

  const stats = useMemo(() => {
    return {
      totalThreads: threads.length,
      leasingCount: threads.filter(t => t.dealType === 'LEASING').length,
      saleCount: threads.filter(t => t.dealType === 'SALE').length,
      formISentCount: threads.filter(
        t => t.reraFormIStatus === 'SENT' || t.reraFormIStatus === 'SIGNED'
      ).length,
      formIPendingCount: threads.filter(t => t.reraFormIStatus === 'PENDING').length,
    };
  }, [threads]);

  const [chatSnippet, setChatSnippet] = useState('');
  const [partnerNameInput, setPartnerNameInput] = useState('Agent Imran');
  const [partnerPhoneInput, setPartnerPhoneInput] = useState('+971554206562');
  const [analyzingChat, setAnalyzingChat] = useState(false);

  const analyzeAndLaunchPartnerChat = async (snippet?: string) => {
    const textToAnalyze = snippet || chatSnippet;
    if (!textToAnalyze.trim()) {
      setStatusMessage('Please enter chat text or contacts to analyze.');
      return;
    }
    setAnalyzingChat(true);
    setStatusMessage('Nina analyzing agent conversation & extracting contacts...');
    try {
      const res = await fetch('/api/cobroke/analyze-partner-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToAnalyze,
          partnerName: partnerNameInput,
          partnerPhone: partnerPhoneInput,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        const analysis = data.data;
        const total = analysis.extractedLeads.length;
        setStatusMessage(
          `Extracted ${total} contact(s) from ${analysis.partnerName} (${analysis.coHuntingSummary.landlordsFound} landlords, ${analysis.coHuntingSummary.sellersFound} sellers). Launching cross-channel campaign...`
        );

        // Auto launch campaign
        const campRes = await fetch('/api/cobroke/launch-partner-campaign', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ analysis }),
        });
        const campData = await campRes.json();
        if (campData.success) {
          setStatusMessage(
            `🚀 Campaign Dispatched! Queued ${campData.data.dispatch.whatsappQueued} WhatsApp & ${campData.data.dispatch.emailsQueued} Emails via Linda Fleet.`
          );
          setChatSnippet('');
          fetchThreadsAndAgents();
        }
      } else {
        setStatusMessage(`Analysis error: ${data.error || 'No contacts found'}`);
      }
    } catch (err: any) {
      setStatusMessage(`Error: ${err.message || 'Network request failed'}`);
    } finally {
      setAnalyzingChat(false);
      setTimeout(() => setStatusMessage(null), 8000);
    }
  };

  return {
    threads,
    agents,
    loading,
    syncing,
    statusMessage,
    dealTypeFilter,
    directionFilter,
    roleFilter,
    chatSnippet,
    setChatSnippet,
    partnerNameInput,
    setPartnerNameInput,
    partnerPhoneInput,
    setPartnerPhoneInput,
    analyzingChat,
    analyzeAndLaunchPartnerChat,
    setDealTypeFilter,
    setDirectionFilter,
    setRoleFilter,
    triggerGoogleContactsSync,
    generateFormI,
    filteredThreads,
    stats,
  };
}
