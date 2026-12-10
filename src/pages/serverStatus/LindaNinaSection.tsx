import React, { Suspense, lazy, useState } from 'react';
import { Inbox3Page } from '../../features/inbox3/Inbox3Page';
import {
  Activity,
  BarChart3,
  Calendar,
  Cpu,
  Database,
  Globe,
  MessageSquare,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import {
  INITIAL_LINDA_THREADS,
  type LindaControlMode,
  type LindaThread,
} from '../../services/lindaSocket.service';

const NinaWhatsAppBotCRM = lazy(() =>
  import('../../components/crm/NinaWhatsAppBotCRM/NinaWhatsAppBotCRM.view').then(m => ({
    default: m.NinaWhatsAppBotCRMView || m.default,
  }))
);
const NinaInboxView = lazy(() =>
  import('../../components/crm/NinaInbox/NinaInbox.View').then(m => ({
    default: m.NinaInboxView,
  }))
);
const LindaInboxLeaf = lazy(() =>
  import('../../components/linda/leaves/LindaInboxLeaf').then(m => ({
    default: m.LindaInboxLeaf,
  }))
);
const LindaLeadIntentsLeaf = lazy(() =>
  import('../../components/linda/leaves/LindaLeadIntentsLeaf').then(m => ({
    default: m.default,
  }))
);
const LindaGuardrailsLeaf = lazy(() =>
  import('../../components/linda/leaves/LindaGuardrailsLeaf').then(m => ({
    default: m.default,
  }))
);
const LindaTemplatesLeaf = lazy(() =>
  import('../../components/linda/leaves/LindaTemplatesLeaf').then(m => ({
    default: m.default,
  }))
);
const LindaAnalyticsLeaf = lazy(() =>
  import('../../components/linda/leaves/LindaAnalyticsLeaf').then(m => ({
    default: m.default,
  }))
);
const LindaViewingsLeaf = lazy(() =>
  import('../../components/linda/leaves/LindaViewingsLeaf').then(m => ({
    default: m.default,
  }))
);
const NinaDraftApprovalTab = lazy(() =>
  import('../../components/crm/NinaWhatsAppBotCRM/tabs/NinaDraftApprovalTab').then(m => ({
    default: m.NinaDraftApprovalTab,
  }))
);
const NativeEngineTab = lazy(() =>
  import('../../components/crm/NinaWhatsAppBotCRM/tabs/NativeEngineTab').then(m => ({
    default: m.NativeEngineTab,
  }))
);

export const LINDA_NINA_DRAWER_ITEM = {
  id: 'linda-nina',
  label: 'Linda & Nina WhatsApp',
  icon: <MessageSquare className="w-4 h-4 text-emerald-500" />,
  children: [
    {
      id: 'linda-nina-inbox',
      label: 'OPERATIONS · Inbox & Live Chat (1)',
      icon: <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />,
    },
    {
      id: 'linda-nina-inbox2',
      label: 'OPERATIONS · Inbox 2 (Linda Web)',
      icon: <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />,
    },
    {
      id: 'linda-nina-inbox3',
      label: 'OPERATIONS · Inbox 3 (WhatsApp CRM)',
      icon: <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />,
    },
    {
      id: 'linda-nina-hot-leads',
      label: 'OPERATIONS · Hot Leads Queue (2)',
      icon: <Activity className="w-3.5 h-3.5 text-red-400" />,
    },
    {
      id: 'linda-nina-campaigns',
      label: 'OPERATIONS · Campaigns & Outreach (3)',
      icon: <Globe className="w-3.5 h-3.5 text-blue-400" />,
    },
    {
      id: 'linda-nina-bot-health',
      label: 'AUTOMATION · Bot Health & QR (4)',
      icon: <Cpu className="w-3.5 h-3.5 text-amber-400" />,
    },
    {
      id: 'linda-nina-terminal',
      label: 'AUTOMATION · Terminal & Playbooks (5)',
      icon: <Terminal className="w-3.5 h-3.5 text-slate-400" />,
    },
    {
      id: 'linda-nina-pillars',
      label: 'GOVERNANCE · 10 Pillars & Live Logs (6)',
      icon: <Database className="w-3.5 h-3.5 text-purple-400" />,
    },
    {
      id: 'linda-nina-md-approvals',
      label: 'GOVERNANCE · MD Access & Approvals',
      icon: <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />,
    },
    {
      id: 'linda-nina-viewings',
      label: 'OPERATIONS · Viewings Calendar',
      icon: <Calendar className="w-3.5 h-3.5 text-teal-400" />,
    },
    {
      id: 'linda-nina-analytics',
      label: 'GOVERNANCE · Linda Analytics',
      icon: <BarChart3 className="w-3.5 h-3.5 text-violet-400" />,
    },
  ],
};

export const LindaNinaSection: React.FC<{ subId: string | null; socketConnected: boolean }> = ({
  subId,
  socketConnected,
}) => {
  const [threads, setThreads] = useState<LindaThread[]>(INITIAL_LINDA_THREADS);
  const [selectedThreadId, setSelectedThreadId] = useState<string>(
    INITIAL_LINDA_THREADS[0]?.id ?? ''
  );
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const selectedThread = threads.find(t => t.id === selectedThreadId) ?? null;

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId);
    setMobileShowChat(true);
  };

  const handleToggleControlMode = (threadId: string, mode: LindaControlMode) => {
    setThreads(prev => prev.map(t => (t.id === threadId ? { ...t, controlMode: mode } : t)));
  };

  const handleSendMessage = (threadId: string, text: string) => {
    setThreads(prev =>
      prev.map(t =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  threadId,
                  sender: 'agent' as const,
                  text,
                  timestamp: new Date().toISOString(),
                },
              ],
            }
          : t
      )
    );
  };

  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
          Loading Linda &amp; Nina WhatsApp workspace...
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              {subId === 'bot-health' || subId === 'terminal'
                ? 'AUTOMATION'
                : subId === 'pillars' || subId === 'md-approvals'
                  ? 'GOVERNANCE'
                  : 'OPERATIONS'}
            </p>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Linda &amp; Nina WhatsApp — {subId ?? 'inbox'}
            </h2>
          </div>
        </div>
        {!subId || subId === 'inbox' ? (
          <NinaInboxView />
        ) : subId === 'inbox2' ? (
          <LindaInboxLeaf
            threads={threads}
            selectedThread={selectedThread}
            selectedThreadId={selectedThreadId}
            socketConnected={socketConnected}
            mobileShowChat={mobileShowChat}
            onSelectThread={handleSelectThread}
            onBackToQueue={() => setMobileShowChat(false)}
            onToggleControlMode={handleToggleControlMode}
            onApproveDraft={(_threadId, _msgId) => {}}
            onSendMessage={handleSendMessage}
            onOpenInspector={() => {}}
          />
        ) : subId === 'inbox3' ? (
          <Inbox3Page />
        ) : subId === 'hot-leads' ? (
          <LindaLeadIntentsLeaf />
        ) : subId === 'campaigns' ? (
          <LindaTemplatesLeaf />
        ) : subId === 'terminal' ? (
          <NativeEngineTab />
        ) : subId === 'pillars' ? (
          <LindaGuardrailsLeaf />
        ) : subId === 'md-approvals' ? (
          <NinaDraftApprovalTab />
        ) : subId === 'viewings' ? (
          <LindaViewingsLeaf />
        ) : subId === 'analytics' ? (
          <LindaAnalyticsLeaf />
        ) : (
          <NinaWhatsAppBotCRM />
        )}
      </div>
    </Suspense>
  );
};
