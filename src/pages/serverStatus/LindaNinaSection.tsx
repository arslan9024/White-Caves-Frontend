import React, { Suspense, lazy } from 'react';
import { Activity, Cpu, Database, Globe, MessageSquare, ShieldCheck, Terminal } from 'lucide-react';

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
  ],
};

export const LindaNinaSection: React.FC<{ subId: string | null; socketConnected: boolean }> = ({
  subId,
  socketConnected,
}) => (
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
          threads={[]}
          selectedThread={null}
          selectedThreadId=""
          socketConnected={socketConnected}
          mobileShowChat={false}
          onSelectThread={() => {}}
          onBackToQueue={() => {}}
          onToggleControlMode={() => {}}
          onApproveDraft={() => {}}
          onSendMessage={() => {}}
          onOpenInspector={() => {}}
        />
      ) : (
        <NinaWhatsAppBotCRM />
      )}
    </div>
  </Suspense>
);
