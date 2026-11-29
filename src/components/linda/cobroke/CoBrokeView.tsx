import React, { FC } from 'react';
import { useCoBrokeLogic } from './CoBrokeLogic.logic';
import { styles } from './CoBrokeStyle.style';
import { CASE_BADGE_REGISTRY } from './CoBrokeData.data';
import type { DealType, Direction, CounterpartyRole } from './CoBrokeData.data';

export interface CoBrokeViewProps {
  isDark?: boolean;
}

export const CoBrokeView: FC<CoBrokeViewProps> = ({ isDark = true }) => {
  const {
    filteredThreads,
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
    stats,
  } = useCoBrokeLogic();

  return (
    <div style={styles.container(isDark)} data-testid="linda-cobroke-view">
      {/* Header Box */}
      <div style={styles.headerBox(isDark)}>
        <div style={styles.titleRow}>
          <div>
            <h2 style={styles.title(isDark)}>
              <span>🤝</span> DAMAC Hills 2 A2A Co-Broking & Agent D2 Network
            </h2>
            <p style={styles.subtitle(isDark)}>
              Automated 8-Case Intent Classifier (Nina), RERA Form I Generator & 50/50 Split Desk
            </p>
          </div>
          <button
            type="button"
            onClick={triggerGoogleContactsSync}
            disabled={syncing}
            style={styles.syncButton(syncing)}
          >
            <span>🔄</span> {syncing ? 'Syncing...' : 'Sync "agent D2" Google Contacts'}
          </button>
        </div>

        {/* Partner Conversation Co-Hunting Fast Ingestion Bar */}
        <div
          style={{
            background: isDark ? 'rgba(30, 41, 59, 0.6)' : '#F1F5F9',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: 8,
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: '#10B981',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <span>⚡</span> Partner Chat & Shared Contacts Ingestion (Imran & Colleagues)
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                placeholder="Partner Name"
                value={partnerNameInput}
                onChange={e => setPartnerNameInput(e.target.value)}
                style={{
                  background: isDark ? '#0F172A' : '#FFFFFF',
                  color: isDark ? '#FFFFFF' : '#0F172A',
                  border: '1px solid #CBD5E1',
                  borderRadius: 4,
                  padding: '4px 8px',
                  fontSize: 12,
                }}
              />
              <input
                type="text"
                placeholder="Partner Mobile (+971...)"
                value={partnerPhoneInput}
                onChange={e => setPartnerPhoneInput(e.target.value)}
                style={{
                  background: isDark ? '#0F172A' : '#FFFFFF',
                  color: isDark ? '#FFFFFF' : '#0F172A',
                  border: '1px solid #CBD5E1',
                  borderRadius: 4,
                  padding: '4px 8px',
                  fontSize: 12,
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <textarea
              rows={2}
              placeholder="Paste raw WhatsApp text with shared owner/buyer numbers and emails from Imran or any agent..."
              value={chatSnippet}
              onChange={e => setChatSnippet(e.target.value)}
              style={{
                flex: 1,
                background: isDark ? '#0F172A' : '#FFFFFF',
                color: isDark ? '#FFFFFF' : '#0F172A',
                border: '1px solid rgba(148, 163, 184, 0.3)',
                borderRadius: 6,
                padding: '6px 10px',
                fontSize: 12,
                fontFamily: 'inherit',
              }}
            />
            <button
              type="button"
              disabled={analyzingChat}
              onClick={() => void analyzeAndLaunchPartnerChat()}
              style={{
                background: analyzingChat ? '#94A3B8' : '#10B981',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 6,
                padding: '0 16px',
                fontSize: 12,
                fontWeight: 700,
                cursor: analyzingChat ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {analyzingChat ? 'Analyzing...' : 'Extract & Launch Campaign'}
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div style={styles.statsRow}>
          <div style={styles.statCard(isDark)}>
            <p style={styles.statValue(isDark)}>{stats.totalThreads}</p>
            <p style={styles.statLabel(isDark)}>Total Co-Broke Inquiries</p>
          </div>
          <div style={styles.statCard(isDark)}>
            <p style={styles.statValue(isDark, '#3B82F6')}>{stats.leasingCount}</p>
            <p style={styles.statLabel(isDark)}>Leasing Deals</p>
          </div>
          <div style={styles.statCard(isDark)}>
            <p style={styles.statValue(isDark, '#10B981')}>{stats.saleCount}</p>
            <p style={styles.statLabel(isDark)}>Sale Deals</p>
          </div>
          <div style={styles.statCard(isDark)}>
            <p style={styles.statValue(isDark, '#F59E0B')}>{stats.formISentCount}</p>
            <p style={styles.statLabel(isDark)}>RERA Form I Dispatched</p>
          </div>
          <div style={styles.statCard(isDark)}>
            <p style={styles.statValue(isDark, '#EF4444')}>{stats.formIPendingCount}</p>
            <p style={styles.statLabel(isDark)}>Pending Form I Gate</p>
          </div>
        </div>

        {statusMessage && <div style={styles.statusAlert(isDark)}>{statusMessage}</div>}

        {/* Filter Pills */}
        <div style={styles.filterBar(isDark)}>
          <div style={styles.filterGroup}>
            <span style={styles.filterLabel(isDark)}>Deal Type:</span>
            {(['ALL', 'LEASING', 'SALE'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setDealTypeFilter(t)}
                style={styles.pillButton(dealTypeFilter === t, isDark)}
              >
                {t}
              </button>
            ))}
          </div>

          <div style={styles.filterGroup}>
            <span style={styles.filterLabel(isDark)}>Direction:</span>
            {(['ALL', 'ASKING', 'PROVIDING'] as const).map(d => (
              <button
                key={d}
                type="button"
                onClick={() => setDirectionFilter(d)}
                style={styles.pillButton(directionFilter === d, isDark)}
              >
                {d}
              </button>
            ))}
          </div>

          <div style={styles.filterGroup}>
            <span style={styles.filterLabel(isDark)}>Client Role:</span>
            {(['ALL', 'TENANT', 'LANDLORD', 'BUYER', 'SELLER'] as const).map(r => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                style={styles.pillButton(roleFilter === r, isDark)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Threads List */}
      <div style={styles.threadList}>
        {loading && <p style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Loading inquiries...</p>}
        {!loading && filteredThreads.length === 0 && (
          <p style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
            No co-broke inquiries matching filters.
          </p>
        )}

        {filteredThreads.map(thread => {
          const badge = CASE_BADGE_REGISTRY[thread.caseCode];
          const isSent = thread.reraFormIStatus === 'SENT' || thread.reraFormIStatus === 'SIGNED';

          return (
            <div key={thread.id} style={styles.threadCard(isDark)}>
              <div style={styles.threadCardHeader}>
                <div style={styles.agentInfo}>
                  <p style={styles.agentName(isDark)}>
                    {thread.partnerAgent?.fullName || 'Partner Agent'}{' '}
                    <span style={{ fontSize: 11, fontWeight: 500, color: '#10B981' }}>
                      ({thread.partnerAgent?.brokerageName || 'RERA Broker'})
                    </span>
                  </p>
                  <p style={styles.agentPhone(isDark)}>{thread.partnerAgent?.phoneE164}</p>
                </div>

                {badge && (
                  <span
                    style={styles.badge(
                      isDark ? badge.bgDark : badge.bgLight,
                      isDark ? badge.colorDark : badge.colorLight
                    )}
                    title={badge.description}
                  >
                    🏷️ {badge.label}
                  </span>
                )}
              </div>

              {/* Raw inbound message */}
              <div style={styles.messageBox(isDark)}>“{thread.rawMessage}”</div>

              {/* Deal Details & Matches */}
              <div style={styles.detailsGrid}>
                <div style={styles.detailItem(isDark)}>
                  <strong>Community:</strong> {thread.community}
                </div>
                {thread.bedrooms && (
                  <div style={styles.detailItem(isDark)}>
                    <strong>Bedrooms:</strong> {thread.bedrooms}BR
                  </div>
                )}
                {thread.budgetOrPriceAed && (
                  <div style={styles.detailItem(isDark)}>
                    <strong>Budget/Price:</strong> AED {thread.budgetOrPriceAed.toLocaleString()}
                  </div>
                )}
                {thread.matchedPropertyIds.length > 0 && (
                  <div style={styles.detailItem(isDark)}>
                    <strong>Matched Properties:</strong>{' '}
                    <span style={{ color: '#10B981' }}>
                      {thread.matchedPropertyIds.length} units
                    </span>
                  </div>
                )}
                {thread.matchedLeadIds.length > 0 && (
                  <div style={styles.detailItem(isDark)}>
                    <strong>Matched Leads:</strong>{' '}
                    <span style={{ color: '#3B82F6' }}>{thread.matchedLeadIds.length} clients</span>
                  </div>
                )}
              </div>

              {/* Actions & RERA Form I */}
              <div style={styles.actionRow}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: isSent ? '#10B981' : '#F59E0B',
                    }}
                  >
                    ● RERA Form I: {thread.reraFormIStatus}
                  </span>
                  <span style={{ fontSize: 11, color: isDark ? '#94A3B8' : '#64748B' }}>
                    • Split: 50/50 Standard
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => generateFormI(thread.id)}
                  style={styles.formIButton(isSent)}
                >
                  {isSent ? '✓ Form I Sent (Viewing Unlocked)' : '📄 Generate RERA Form I'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CoBrokeView;
