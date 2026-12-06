// FILE: src/pages/dashboard/LindaDashboardPage.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Building2, LayoutDashboard, MessageSquare, Settings, X } from 'lucide-react';
import { LindaContextDrawer } from '../../components/linda/LindaContextDrawer';
import { LindaLeafRenderer } from '../../components/linda/LindaLeafRenderer';
import {
  LINDA_ALL_LEAVES,
  LindaLeafId,
  getLindaLeafById,
} from '../../components/linda/lindaNav.data';
import {
  INITIAL_LINDA_THREADS,
  LindaControlMode,
  LindaSocketService,
  LindaThread,
} from '../../services/lindaSocket.service';

export const LindaDashboardPage: React.FC = () => {
  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const getInitialLeaf = (): LindaLeafId => {
    if (typeof window === 'undefined') return 'active-chats';
    const tab = new URLSearchParams(window.location.search).get('tab');
    return getLindaLeafById(tab).id;
  };

  const socketRef = useRef<LindaSocketService | null>(null);
  const [activeLeaf, setActiveLeaf] = useState<LindaLeafId>(getInitialLeaf);
  const [threads, setThreads] = useState<LindaThread[]>(INITIAL_LINDA_THREADS);
  const [selectedThreadId, setSelectedThreadId] = useState<string>(INITIAL_LINDA_THREADS[0].id);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [socketConnected, setSocketConnected] = useState<boolean>(true);
  const [mobileShowChat, setMobileShowChat] = useState<boolean>(false);

  useEffect(() => {
    const service = new LindaSocketService();
    socketRef.current = service;
    service.connect({ onStatusChange: setSocketConnected });
    return () => service.disconnect();
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const tab = new URLSearchParams(window.location.search).get('tab');
      setActiveLeaf(getLindaLeafById(tab).id);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const selectedThread = useMemo(
    () => threads.find(t => t.id === selectedThreadId) ?? null,
    [threads, selectedThreadId]
  );

  const handleSelectLeaf = (leafId: LindaLeafId) => {
    setActiveLeaf(leafId);
    const leaf = getLindaLeafById(leafId);
    window.history.pushState({}, '', leaf.route);
  };

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId);
    setMobileShowChat(true);
    setIsDrawerOpen(true);
    setThreads(prev => prev.map(t => (t.id === threadId ? { ...t, unreadCount: 0 } : t)));
  };

  const handleToggleControlMode = (threadId: string, mode: LindaControlMode) => {
    setThreads(prev => prev.map(t => (t.id === threadId ? { ...t, controlMode: mode } : t)));
    void socketRef.current?.toggleControlMode(threadId, mode);
  };

  const handleApproveDraft = (threadId: string, messageId: string, editedText?: string) => {
    setThreads(prev =>
      prev.map(t =>
        t.id !== threadId
          ? t
          : {
              ...t,
              status: 'bot_active',
              messages: t.messages.map(m =>
                m.id === messageId ? { ...m, isDraft: false, text: editedText ?? m.text } : m
              ),
            }
      )
    );
    void socketRef.current?.approveDraft(threadId, messageId, editedText);
  };

  const handleSendMessage = async (threadId: string, text: string) => {
    const msg = await socketRef.current?.sendMessage(threadId, text);
    if (!msg) return;
    setThreads(prev =>
      prev.map(t =>
        t.id === threadId
          ? {
              ...t,
              lastMessage: text,
              lastTimestamp: msg.timestamp,
              messages: [...t.messages, msg],
            }
          : t
      )
    );
  };

  const handleQuickAction = (threadId: string, action: 'book_viewing' | 'send_pdc_quote') => {
    void socketRef.current?.triggerQuickAction(threadId, action);
  };

  return (
    <div
      data-testid="linda-command-center"
      className="relative flex h-[100dvh] w-full overflow-hidden bg-[#FFFFFF]"
    >
      {/* 64px Collapsed CRM Icon Rail */}
      <nav
        aria-label="CRM Icon Rail"
        className="hidden h-full w-16 shrink-0 flex-col items-center justify-between border-e border-slate-800 bg-[#0F172A] py-4 text-slate-300 lg:flex"
      >
        <div className="flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            title="Executive Dashboard"
            className="rounded-lg p-2.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <LayoutDashboard className="h-5 w-5" />
          </button>
          <button
            type="button"
            title="Linda WhatsApp AI"
            className="rounded-lg bg-[#E31E24] p-2.5 text-white shadow-sm"
          >
            <MessageSquare className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard/daisy')}
            title="Leasing Inventory"
            className="rounded-lg p-2.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <Building2 className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard/zoe')}
            title="AI Command"
            className="rounded-lg p-2.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <Bot className="h-5 w-5" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard/settings')}
          title="Settings"
          className="rounded-lg p-2.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <Settings className="h-5 w-5" />
        </button>
      </nav>

      {/* Main Content Area: Sticky Sub-Header Tabs + Atomic Leaf Renderer */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-20 flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 bg-[#FFFFFF] px-4 py-2">
          {LINDA_ALL_LEAVES.map(leaf => {
            const isActive = activeLeaf === leaf.id;
            return (
              <button
                key={leaf.id}
                type="button"
                onClick={() => handleSelectLeaf(leaf.id)}
                data-testid={`linda-tab-${leaf.id}`}
                className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[#E31E24] text-white shadow-sm'
                    : 'text-[#0F172A] hover:bg-slate-100'
                }`}
              >
                {leaf.label}
              </button>
            );
          })}
          <div className="ms-auto flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => navigate('/dashboard/aiams/linda?part=1')}
              data-testid="linda-campaign-part1-btn"
              className="rounded-md border border-[#E31E24]/30 bg-[#E31E24]/10 px-2.5 py-1 text-xs font-bold text-[#E31E24] hover:bg-[#E31E24] hover:text-white"
            >
              Part 1 Campaign
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard/aiams/linda?part=6')}
              data-testid="linda-campaign-part6-btn"
              className="rounded-md border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#0F172A] hover:bg-[#0F172A] hover:text-white"
            >
              Part 6 Campaign
            </button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-hidden">
          <LindaLeafRenderer
            activeLeaf={activeLeaf}
            inboxProps={{
              threads,
              selectedThread,
              selectedThreadId,
              socketConnected,
              mobileShowChat,
              onSelectThread: handleSelectThread,
              onBackToQueue: () => setMobileShowChat(false),
              onToggleControlMode: handleToggleControlMode,
              onApproveDraft: handleApproveDraft,
              onSendMessage: handleSendMessage,
              onOpenInspector: () => setIsDrawerOpen(true),
            }}
          />
        </div>
      </div>

      {/* Dismissible Contextual Inspector Drawer (320px-340px, closed by default, slide-over <1280px) */}
      {isDrawerOpen && (
        <aside
          aria-label="Contextual Inspector Drawer"
          data-testid="linda-inspector-drawer"
          className="fixed inset-y-0 end-0 z-40 flex w-[320px] flex-col border-s border-slate-200 bg-[#FFFFFF] shadow-2xl xl:static xl:w-[340px] xl:shadow-none"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
              Record Inspector
            </span>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              aria-label="Close Inspector"
              className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <LindaContextDrawer
              thread={selectedThread}
              isOpen={isDrawerOpen}
              onClose={() => setIsDrawerOpen(false)}
              onQuickAction={handleQuickAction}
            />
          </div>
        </aside>
      )}
    </div>
  );
};

export default LindaDashboardPage;
