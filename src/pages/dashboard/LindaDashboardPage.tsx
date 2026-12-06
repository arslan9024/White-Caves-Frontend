import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Building2, LayoutDashboard, MessageSquare, Settings } from 'lucide-react';
import { LindaThreadSidebar } from '../../components/linda/LindaThreadSidebar';
import { LindaChatCanvas } from '../../components/linda/LindaChatCanvas';
import { LindaContextDrawer } from '../../components/linda/LindaContextDrawer';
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
  const socketRef = useRef<LindaSocketService | null>(null);
  const [threads, setThreads] = useState<LindaThread[]>(INITIAL_LINDA_THREADS);
  const [selectedThreadId, setSelectedThreadId] = useState<string>(INITIAL_LINDA_THREADS[0].id);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [socketConnected, setSocketConnected] = useState<boolean>(true);
  const [mobileShowChat, setMobileShowChat] = useState<boolean>(false);

  useEffect(() => {
    const service = new LindaSocketService();
    socketRef.current = service;
    service.connect({
      onStatusChange: setSocketConnected,
    });
    return () => service.disconnect();
  }, []);

  const selectedThread = useMemo(
    () => threads.find((t) => t.id === selectedThreadId) ?? null,
    [threads, selectedThreadId]
  );

  const handleSelectThread = (threadId: string) => {
    setSelectedThreadId(threadId);
    setMobileShowChat(true);
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
    );
  };

  const handleToggleControlMode = (threadId: string, mode: LindaControlMode) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, controlMode: mode } : t))
    );
    void socketRef.current?.toggleControlMode(threadId, mode);
  };

  const handleApproveDraft = (threadId: string, messageId: string, editedText?: string) => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          status: 'bot_active',
          messages: t.messages.map((m) =>
            m.id === messageId
              ? { ...m, isDraft: false, text: editedText ?? m.text }
              : m
          ),
        };
      })
    );
    void socketRef.current?.approveDraft(threadId, messageId, editedText);
  };

  const handleSendMessage = async (threadId: string, text: string) => {
    const msg = await socketRef.current?.sendMessage(threadId, text);
    if (!msg) return;
    setThreads((prev) =>
      prev.map((t) =>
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
      className="grid h-[100dvh] w-full overflow-hidden bg-[#FFFFFF] grid-cols-1 lg:grid-cols-[64px_280px_minmax(420px,1fr)] xl:grid-cols-[64px_280px_minmax(420px,1fr)_340px]"
    >
      {/* 64px Collapsed CRM Icon Rail */}
      <nav
        aria-label="CRM Icon Rail"
        className="hidden h-full w-16 flex-col items-center justify-between border-e border-slate-800 bg-[#0F172A] py-4 text-slate-300 lg:flex"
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

      {/* 280px Left Conversation Queue */}
      <div className={`${mobileShowChat ? 'hidden lg:block' : 'block'} h-full overflow-hidden`}>
        <LindaThreadSidebar
          threads={threads}
          selectedThreadId={selectedThreadId}
          onSelectThread={handleSelectThread}
        />
      </div>

      {/* Center Chat Canvas */}
      <div className={`${mobileShowChat ? 'flex' : 'hidden lg:flex'} h-full min-w-0 overflow-hidden`}>
        <LindaChatCanvas
          thread={selectedThread}
          socketConnected={socketConnected}
          onToggleControlMode={handleToggleControlMode}
          onApproveDraft={handleApproveDraft}
          onSendMessage={handleSendMessage}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onBackMobile={() => setMobileShowChat(false)}
        />
      </div>

      {/* 340px Right Context Drawer */}
      <LindaContextDrawer
        thread={selectedThread}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onQuickAction={handleQuickAction}
      />
    </div>
  );
};

export default LindaDashboardPage;
