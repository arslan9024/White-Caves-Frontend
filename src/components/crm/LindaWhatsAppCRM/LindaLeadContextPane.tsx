// FILE: src/components/crm/LindaWhatsAppCRM/LindaLeadContextPane.tsx
/**
 * White Caves Real Estate LLC - Linda Lead Context Pane
 * Standard: AEGIS Canonical 12-Way Architecture Standard
 * Single Purpose File Law: < 350 lines
 */

import React, { FC } from 'react';
import type { LindaConversationItem } from './LindaWhatsAppCRM.data';
import { LindaLeadContextActions } from './LindaLeadContextActions';
import { LindaLeadDetailsCard } from './LindaLeadDetailsCard';
import { LindaTitleDeedStatusBadge } from './LindaTitleDeedStatusBadge';
import { useLindaLeadContext } from './LindaLeadContext.logic';

export interface LindaLeadContextPaneProps {
  conversation?: LindaConversationItem;
  onAction?: (
    action: 'schedule_viewing' | 'send_brochure' | 'escalate_broker' | 'takeover',
    conv: LindaConversationItem
  ) => void;
  onShareTourVideo?: (tourUrl: string) => void;
}

export const LindaLeadContextPane: FC<LindaLeadContextPaneProps> = ({
  conversation,
  onAction,
  onShareTourVideo,
}) => {
  const {
    workflowStatus,
    matchedUnits,
    copiedPhone,
    currentStage,
    setCurrentStage,
    currentIntent,
    setCurrentIntent,
    docStatus,
    ocrProcessing,
    handleCopyPhone,
    handleQualifyAndMatch,
    handleScheduleViewing,
    handleHumanTakeover,
    handleStage2Handoff,
    handleDocumentIntake,
    handleSendToHenry,
    handleBridgeToMary,
    handleBridgeToDaisy,
    handleDripCampaign,
  } = useLindaLeadContext(conversation, onAction);

  if (!conversation) return null;

  return (
    <div
      data-testid="linda-lead-context-pane"
      style={{
        width: '320px',
        borderLeft: '1px solid rgba(148, 163, 184, 0.18)',
        backgroundColor: '#0F172A',
        color: '#F8FAFC',
        padding: '1rem',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(148, 163, 184, 0.2)',
          paddingBottom: '0.5rem',
        }}
      >
        <h4 style={{ margin: 0, fontSize: '0.88rem', fontWeight: 700, color: '#38BDF8' }}>
          Lead Intelligence
        </h4>
        <span
          style={{
            fontSize: '0.68rem',
            padding: '2px 8px',
            borderRadius: 4,
            backgroundColor: conversation.gorahaSaved
              ? 'rgba(34, 197, 94, 0.2)'
              : 'rgba(239, 68, 68, 0.2)',
            color: conversation.gorahaSaved ? '#4ADE80' : '#FCA5A5',
          }}
        >
          {conversation.gorahaSaved ? 'Saved Contact' : 'New Prospect'}
        </span>
      </div>

      <LindaLeadDetailsCard
        conversation={conversation}
        copiedPhone={copiedPhone}
        onCopyPhone={handleCopyPhone}
        currentStage={currentStage}
        onSelectStage={setCurrentStage}
        currentIntent={currentIntent}
        onSelectIntent={setCurrentIntent}
        onShareTourVideo={onShareTourVideo}
      />

      <LindaTitleDeedStatusBadge status={docStatus} />

      <LindaLeadContextActions
        conversation={conversation}
        ocrProcessing={ocrProcessing}
        onHumanTakeover={() => void handleHumanTakeover()}
        onStage2Handoff={() => void handleStage2Handoff()}
        onQualifyAndMatch={() => void handleQualifyAndMatch()}
        onScheduleViewing={() => void handleScheduleViewing()}
        onSendToHenry={handleSendToHenry}
        onBridgeToMary={() => void handleBridgeToMary()}
        onBridgeToDaisy={() => void handleBridgeToDaisy()}
        onDocumentIntake={e => void handleDocumentIntake(e)}
        onDripCampaign={() => void handleDripCampaign()}
      />

      {workflowStatus && (
        <div
          data-testid="linda-workflow-status"
          style={{
            padding: '0.5rem 0.75rem',
            borderRadius: 6,
            backgroundColor: 'rgba(37, 211, 102, 0.15)',
            border: '1px solid rgba(37, 211, 102, 0.4)',
            color: '#86EFAC',
            fontSize: '0.72rem',
            lineHeight: 1.4,
          }}
        >
          {workflowStatus}
        </div>
      )}

      {matchedUnits.length > 0 && (
        <div
          data-testid="linda-matched-units"
          style={{
            padding: '0.6rem',
            borderRadius: 6,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            fontSize: '0.72rem',
          }}
        >
          <div style={{ fontWeight: 700, color: '#38BDF8', marginBottom: 4 }}>
            Matched Inventory:
          </div>
          {matchedUnits.map(u => (
            <div key={u.id} style={{ color: '#E2E8F0', padding: '2px 0' }}>
              • {u.title} ({u.source})
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
