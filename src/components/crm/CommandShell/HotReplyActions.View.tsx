import React from 'react';
import { MessageSquare, Bot, FileText } from 'lucide-react';

export interface HotReplyActionsProps {
  messageId: string;
  onReply: (messageId: string) => void;
  onLindaAi: (messageId: string) => void;
  onDraftFormA: (messageId: string) => void;
}

export const HotReplyActions: React.FC<HotReplyActionsProps> = ({
  messageId,
  onReply,
  onLindaAi,
  onDraftFormA,
}) => {
  return (
    <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
      <button
        type="button"
        onClick={() => onReply(messageId)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 8px',
          fontSize: 11,
          borderRadius: 4,
          border: '1px solid #334155',
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          cursor: 'pointer',
        }}
      >
        <MessageSquare size={12} />
        Reply
      </button>
      <button
        type="button"
        onClick={() => onLindaAi(messageId)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 8px',
          fontSize: 11,
          borderRadius: 4,
          border: '1px solid #E31E24',
          backgroundColor: '#E31E24',
          color: '#FFFFFF',
          cursor: 'pointer',
        }}
      >
        <Bot size={12} />
        Linda AI
      </button>
      <button
        type="button"
        onClick={() => onDraftFormA(messageId)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 8px',
          fontSize: 11,
          borderRadius: 4,
          border: '1px solid #334155',
          backgroundColor: '#1E293B',
          color: '#FFFFFF',
          cursor: 'pointer',
        }}
      >
        <FileText size={12} />
        Draft Form A
      </button>
    </div>
  );
};
