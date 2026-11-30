// FILE: src/components/crm/LindaWhatsAppCRM/LindaLiveWhatsAppWeb.tsx
/**
 * White Caves Real Estate LLC - Linda Live WhatsApp Web Desk
 * Standard: AEGIS Canonical 12-Way Architecture Standard (<250 lines)
 */

import React, { FC } from 'react';
import { useTheme } from '../../../context/ThemeContext';
import type { LindaConversationItem } from './LindaWhatsAppCRM.data';
import { LindaChatListPane } from './LindaChatListPane';
import { LindaChatThreadPane } from './LindaChatThreadPane';
import { LindaQuickReplyBar } from './LindaQuickReplyBar';
import { LindaLeadContextPane } from './LindaLeadContextPane';
import { LindaLiveTopBar } from './LindaLiveTopBar';
import { LindaLinkAccountModal } from './LindaLinkAccountModal';
import { useLindaLiveOrchestrator } from './useLindaLiveOrchestrator';

export interface LindaLiveWhatsAppWebProps {
  conversations: LindaConversationItem[];
  isLiveConnected?: boolean;
  heartbeatLatency?: number;
  onSendMessage?: (convId: string, text: string) => void;
  onAutoReplyWithAI?: (conv: LindaConversationItem) => void;
}

export const LindaLiveWhatsAppWeb: FC<LindaLiveWhatsAppWebProps> = ({
  conversations,
  isLiveConnected = false,
  heartbeatLatency = 28,
  onSendMessage,
  onAutoReplyWithAI,
}) => {
  const { isDark } = useTheme();

  const {
    selectedConvId,
    setSelectedConvId,
    chatTypeFilter,
    setChatTypeFilter,
    selectedCluster,
    setSelectedCluster,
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
  } = useLindaLiveOrchestrator({
    conversations,
    onSendMessage,
    onAutoReplyWithAI,
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <LindaLiveTopBar
        isDark={isDark}
        isLiveConnected={isLiveConnected}
        heartbeatLatency={heartbeatLatency}
        unreadOnly={unreadOnly}
        unreadTotal={unreadTotal}
        showContextPane={showContextPane}
        onToggleUnread={() => setUnreadOnly(prev => !prev)}
        onToggleContextPane={() => setShowContextPane(prev => !prev)}
        selectedAccount={selectedAccount}
      />

      <div
        data-testid="linda-live-whatsapp-web"
        style={{
          display: 'grid',
          gridTemplateColumns: showContextPane ? '340px 1fr 260px' : '340px 1fr',
          height: 'calc(100vh - 180px)',
          minHeight: 560,
          borderRadius: 14,
          overflow: 'hidden',
          border: isDark ? '1px solid rgba(37, 211, 102, 0.35)' : '1px solid #CBD5E1',
          background: isDark ? '#0B141A' : '#FFFFFF',
          boxShadow: isDark ? '0 8px 30px rgba(0,0,0,0.45)' : '0 4px 20px rgba(0,0,0,0.06)',
        }}
      >
        <LindaChatListPane
          isDark={isDark}
          conversations={filteredConversations}
          selectedConvId={selectedConvId}
          searchFilter={searchFilter}
          onSearchChange={setSearchFilter}
          onSelectConversation={setSelectedConvId}
          accountOptions={accountOptions}
          selectedAccount={selectedAccount}
          onSelectAccount={setSelectedAccount}
          chatTypeFilter={chatTypeFilter}
          onSelectChatType={setChatTypeFilter}
          selectedCluster={selectedCluster}
          onSelectCluster={setSelectedCluster}
          onOpenLinkModal={() => setShowLinkModal(true)}
          isLoading={isLoadingAccount}
        />

        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, height: '100%' }}>
          {sendError && (
            <div
              role="alert"
              style={{
                padding: '6px 12px',
                background: 'rgba(239, 68, 68, 0.16)',
                borderBottom: '1px solid rgba(239, 68, 68, 0.45)',
                color: '#FCA5A5',
                fontSize: 11,
                fontWeight: 600,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>Delivery error: {sendError}</span>
              <button
                type="button"
                onClick={() => setSendError(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#FCA5A5',
                  cursor: 'pointer',
                }}
              >
                Dismiss
              </button>
            </div>
          )}
          <LindaQuickReplyBar onSelectTemplate={setInputMessage} />
          <LindaChatThreadPane
            isDark={isDark}
            selectedConv={selectedConv}
            activeMessages={activeMessages}
            inputMessage={inputMessage}
            onInputChange={setInputMessage}
            onSend={handleSend}
            onAiDraft={handleAiDraft}
            onHumanTakeover={handleHumanTakeover}
            isAiComposing={isAiComposing}
          />
        </div>

        {showContextPane && (
          <LindaLeadContextPane
            conversation={selectedConv}
            onShareTourVideo={tourUrl => {
              setInputMessage(`📹 Here is the verified property video & virtual tour: ${tourUrl}`);
            }}
          />
        )}
      </div>

      <LindaLinkAccountModal
        isOpen={showLinkModal}
        onClose={() => setShowLinkModal(false)}
        onSuccess={handleLinkSuccess}
      />
    </div>
  );
};
