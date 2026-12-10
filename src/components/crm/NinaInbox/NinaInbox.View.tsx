import React from 'react';
import { MessageSquare, Users, Sparkles, Send, FileCheck } from 'lucide-react';
import { useNinaInbox } from './NinaInbox.logic';
import { classifyNinaIntent } from '../../../lib/codecs/ninaIntentRules.fp';

export const NinaInboxView: React.FC = () => {
  const { messages, selectedMessage, setSelectedMessage, activeTab, setActiveTab, pendingApprovals, approveDraft } = useNinaInbox();
  const selectedIntent = selectedMessage ? classifyNinaIntent(selectedMessage.text) : null;

  return (
    <div
      style={{
        display: 'flex',
        height: '100%',
        backgroundColor: '#0F172A',
        color: '#F8FAFC',
        borderRadius: '12px',
        border: '1px solid #1E293B',
        overflow: 'hidden',
      }}
    >
      {/* Left Chat List */}
      <div
        style={{
          width: '380px',
          borderRight: '1px solid #1E293B',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{ padding: '1rem', borderBottom: '1px solid #1E293B', backgroundColor: '#131D31' }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '0.75rem',
            }}
          >
            <MessageSquare size={18} color="#E31E24" />
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>Nina & Linda A2A Inbox</h3>
          </div>

          {/* Filter Tabs */}
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {(['ALL', 'AGENT_D2', 'CAMPAIGNS'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  backgroundColor: activeTab === tab ? '#E31E24' : '#1E293B',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                }}
              >
                {tab === 'ALL'
                  ? 'All Chats'
                  : tab === 'AGENT_D2'
                    ? 'Agent D2 (Co-Broke)'
                    : 'Campaigns'}
              </button>
            ))}
          </div>
        </div>

        {/* Message Thread List */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {pendingApprovals.map(item => (
            <div key={item.id} style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #1E293B', backgroundColor: '#172554' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 700, color: '#93C5FD' }}>
                <span>{item.name}</span>
                <span>{item.approved ? 'APPROVED' : 'PENDING APPROVAL'}</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: '#E2E8F0', margin: '4px 0' }}>{item.draftReply}</div>
              {!item.approved && (
                <button onClick={() => approveDraft(item.id)} style={{ padding: '3px 8px', fontSize: '0.72rem', fontWeight: 700, backgroundColor: '#10B981', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Approve Draft
                </button>
              )}
            </div>
          ))}
          {messages.map(item => {
            const isSelected = selectedMessage?.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedMessage(item)}
                style={{
                  padding: '0.85rem 1rem',
                  borderBottom: '1px solid #1E293B',
                  backgroundColor: isSelected ? '#1E293B' : 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '4px',
                  }}
                >
                  <span
                    style={{
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      color: isSelected ? '#38BDF8' : '#F8FAFC',
                    }}
                  >
                    {item.senderName}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: '#64748B' }}>{item.timestamp}</span>
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.78rem',
                    color: '#94A3B8',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {item.text}
                </p>
                <div style={{ display: 'flex', gap: '4px', marginTop: '6px' }}>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      backgroundColor: 'rgba(56, 189, 248, 0.15)',
                      color: '#38BDF8',
                      padding: '2px 6px',
                      borderRadius: '4px',
                    }}
                  >
                    Case {item.intent.caseId}: {item.intent.domain}
                  </span>
                  {item.isAgentD2 && (
                    <span
                      style={{
                        fontSize: '0.68rem',
                        backgroundColor: 'rgba(239, 68, 68, 0.15)',
                        color: '#E31E24',
                        padding: '2px 6px',
                        borderRadius: '4px',
                      }}
                    >
                      Agent D2
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Conversation & Intent Pane */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {selectedMessage ? (
          <>
            <div
              style={{
                padding: '1rem',
                borderBottom: '1px solid #1E293B',
                backgroundColor: '#131D31',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800 }}>
                  {selectedMessage.senderName}
                </h4>
                <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                  {selectedMessage.senderPhone}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                  Campaign: {selectedMessage.campaignSource || 'Direct'}
                </span>
              </div>
            </div>

            {/* Chat Body */}
            <div
              style={{
                flex: 1,
                padding: '1.25rem',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div
                style={{
                  alignSelf: 'flex-start',
                  maxWidth: '75%',
                  backgroundColor: '#1E293B',
                  padding: '0.85rem 1rem',
                  borderRadius: '12px',
                }}
              >
                <div style={{ fontSize: '0.85rem', lineHeight: 1.5 }}>{selectedMessage.text}</div>
                <div
                  style={{
                    fontSize: '0.7rem',
                    color: '#64748B',
                    marginTop: '4px',
                    textAlign: 'right',
                  }}
                >
                  {selectedMessage.timestamp}
                </div>
              </div>

              {/* Nina Intent Card */}
              {selectedIntent && (
                <div
                  style={{
                    padding: '1rem',
                    borderRadius: '10px',
                    backgroundColor: '#0B1120',
                    border: '1px solid #334155',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      color: '#38BDF8',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      marginBottom: '0.5rem',
                    }}
                  >
                    <Sparkles size={16} />
                    Nina A2A Intent Engine: Case #{selectedIntent.caseId} Detected
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#E2E8F0', marginBottom: '0.5rem' }}>
                    <strong>Classification:</strong> {selectedIntent.label}
                  </div>
                  <div
                    style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: '#94A3B8' }}
                  >
                    <span>
                      Statutory Document:{' '}
                      <strong>{selectedIntent.reraFormRequired || 'None'}</strong>
                    </span>
                    <span>
                      Standard Commission:{' '}
                      <strong>{selectedIntent.commissionSplitPercent}% Split</strong>
                    </span>
                  </div>

                  {selectedIntent.reraFormRequired === 'FORM_I' && (
                    <button
                      style={{
                        marginTop: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        backgroundColor: '#E31E24',
                        color: '#FFFFFF',
                        border: 'none',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <FileCheck size={14} />
                      Generate RERA Form I Agreement
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Input bar */}
            <div
              style={{
                padding: '0.75rem 1rem',
                borderTop: '1px solid #1E293B',
                display: 'flex',
                gap: '0.5rem',
              }}
            >
              <input
                type="text"
                placeholder="Reply as Linda AI or send co-broking terms..."
                style={{
                  flex: 1,
                  backgroundColor: '#1E293B',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  color: '#FFFFFF',
                  outline: 'none',
                  fontSize: '0.85rem',
                }}
              />
              <button
                style={{
                  backgroundColor: '#E31E24',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Send size={16} />
              </button>
            </div>
          </>
        ) : (
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748B',
            }}
          >
            Select a message to inspect Nina A2A Co-Broking telemetry.
          </div>
        )}
      </div>
    </div>
  );
};
