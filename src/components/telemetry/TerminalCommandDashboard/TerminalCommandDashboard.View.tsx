/**
 * TerminalCommandDashboard.View.tsx
 * Asymmetric 2-Column Split: Left (42% Inputs/KPIs/Feed/CLI) | Right (58% Deep Slate Output Console).
 */
import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Terminal,
  ShieldAlert,
  Lock,
  Unlock,
  ChevronRight,
} from 'lucide-react';
import { useTerminalCommandDashboard } from './TerminalCommandDashboard.logic';
import { OUTPUT_CHANNEL_TABS } from './TerminalCommandDashboard.data';
import { formatNextSendEta, maskSensitiveJson } from './terminalCommandDashboard.fp';
import { terminalStyles } from './TerminalCommandDashboard.style';

export interface TerminalCommandDashboardProps {
  apiBaseUrl?: string;
}

export const TerminalCommandDashboardView: React.FC<TerminalCommandDashboardProps> = ({
  apiBaseUrl = '',
}) => {
  const vm = useTerminalCommandDashboard(apiBaseUrl);

  return (
    <div style={terminalStyles.container(vm.leftWidthPct)} data-testid="terminal-command-dashboard">
      {/* LEFT PANE (42%): KPIs, Inbound Feed, Campaign Controls, CLI Input */}
      <section style={terminalStyles.leftPane} aria-label="Campaign Controls and Telemetry Inputs">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
            DH2 Part 1 — Command &amp; Control
          </h2>
          <span style={{ fontSize: '12px', color: '#475569', fontVariantNumeric: 'tabular-nums' }}>
            Next send: {formatNextSendEta(vm.kpi.nextSendEtaSeconds)}
          </span>
        </header>

        {/* 2x2 Tabular KPI Stats */}
        <div style={terminalStyles.kpiGrid}>
          {[
            { label: 'Sent', value: vm.kpi.sent, color: '#0F172A' },
            { label: 'Delivered', value: vm.kpi.delivered, color: '#15803D' },
            { label: 'Replied', value: vm.kpi.replied, color: '#1D4ED8' },
            { label: 'Failed / Blocked', value: vm.kpi.failed, color: '#E31E24' },
          ].map(stat => (
            <div key={stat.label} style={terminalStyles.kpiCard}>
              <div style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase' }}>
                {stat.label}
              </div>
              <div
                style={{
                  fontSize: '20px',
                  fontWeight: 700,
                  color: stat.color,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* DH2 Part 1 Campaign Inputs */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            padding: '10px',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
          }}
        >
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button
              type="button"
              style={terminalStyles.secondaryBtn}
              disabled={vm.isBusy}
              onClick={() => vm.runCampaignAction('dry_run')}
            >
              Dry Run
            </button>
            <button
              type="button"
              style={terminalStyles.primaryBtn}
              disabled={vm.isBusy}
              onClick={() => vm.runCampaignAction('launch')}
            >
              <Play size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} /> Launch
            </button>
            <button
              type="button"
              style={terminalStyles.secondaryBtn}
              disabled={vm.isBusy}
              onClick={() => vm.runCampaignAction('pause')}
            >
              <Pause size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} /> Pause
            </button>
            <button
              type="button"
              style={terminalStyles.secondaryBtn}
              disabled={vm.isBusy}
              onClick={() => vm.runCampaignAction('retry_failed')}
            >
              <RotateCcw size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} /> Retry
              Failed
            </button>
          </div>
          <label style={{ fontSize: '12px', color: '#334155' }}>
            Pacing (seconds):
            <input
              type="number"
              min={25}
              max={65}
              value={vm.pacingSeconds}
              onChange={e => vm.setPacingSeconds(Number(e.target.value))}
              style={{
                marginLeft: 8,
                width: 64,
                padding: '2px 6px',
                border: '1px solid #CBD5E1',
                borderRadius: 4,
              }}
            />
          </label>
          <textarea
            rows={2}
            value={vm.templateText}
            onChange={e => vm.setTemplateText(e.target.value)}
            aria-label="Campaign message template"
            style={{
              width: '100%',
              fontSize: '12px',
              padding: '6px',
              border: '1px solid #CBD5E1',
              borderRadius: 6,
            }}
          />
        </div>

        {/* Live Inbound Reply Feed */}
        <div
          style={{
            flex: 1,
            minHeight: '120px',
            overflowY: 'auto',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '8px',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A', marginBottom: 6 }}>
            Live Inbound Reply Feed
          </div>
          {vm.inboundFeed.length === 0 ? (
            <div style={{ fontSize: '12px', color: '#94A3B8' }}>
              Waiting for inbound landlord replies...
            </div>
          ) : (
            vm.inboundFeed.map(item => (
              <div
                key={item.id}
                style={{ fontSize: '12px', padding: '6px 0', borderBottom: '1px solid #F1F5F9' }}
              >
                <strong>{item.from}</strong>: {item.body}
              </div>
            ))
          )}
        </div>

        {/* Bottom CLI Command Input */}
        <form
          onSubmit={vm.submitCliCommand}
          style={{ display: 'flex', gap: '6px', alignItems: 'center' }}
        >
          <Terminal size={16} color="#0F172A" />
          <input
            type="text"
            value={vm.cliInput}
            onChange={e => vm.setCliInput(e.target.value)}
            placeholder="Type command (diagnose, dry-run, retry-failed)..."
            aria-label="CLI Command Input"
            style={{
              flex: 1,
              padding: '8px 10px',
              border: '1px solid #CBD5E1',
              borderRadius: 6,
              fontSize: '12px',
            }}
          />
          <button type="submit" style={terminalStyles.primaryBtn}>
            Run
          </button>
        </form>
      </section>

      {/* RESIZER */}
      <div
        role="separator"
        aria-orientation="vertical"
        style={terminalStyles.resizer}
        onDoubleClick={() => vm.setLeftWidthPct(42)}
      />

      {/* RIGHT PANE (58%): Deep Slate Output Console */}
      <section style={terminalStyles.rightPane} aria-label="Live Execution Outputs">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 14px',
            borderBottom: '1px solid #1E293B',
          }}
        >
          <div style={{ display: 'flex', gap: '6px' }}>
            {OUTPUT_CHANNEL_TABS.map(tab => (
              <button
                key={tab}
                type="button"
                onClick={() => vm.setActiveTab(tab)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 6,
                  border: 'none',
                  fontSize: '12px',
                  cursor: 'pointer',
                  backgroundColor: vm.activeTab === tab ? '#E31E24' : '#1E293B',
                  color: '#FFFFFF',
                }}
              >
                {tab}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <input
              type="search"
              value={vm.searchQuery}
              onChange={e => vm.setSearchQuery(e.target.value)}
              placeholder="Filter logs..."
              aria-label="Filter output logs"
              style={{
                padding: '3px 8px',
                borderRadius: 4,
                border: '1px solid #334155',
                backgroundColor: '#1E293B',
                color: '#F8FAFC',
                fontSize: '11px',
                width: '130px',
              }}
            />
            {(['INFO', 'WARN', 'ERROR'] as const).map(sev => (
              <button
                key={sev}
                type="button"
                onClick={() => vm.setSeverities(prev => ({ ...prev, [sev]: !prev[sev] }))}
                style={{
                  padding: '3px 8px',
                  borderRadius: 4,
                  border: '1px solid #334155',
                  fontSize: '11px',
                  cursor: 'pointer',
                  backgroundColor: vm.severities[sev] ? '#334155' : 'transparent',
                  color: '#F8FAFC',
                }}
              >
                {sev}
              </button>
            ))}
            <button
              type="button"
              onClick={() => vm.setAutoScrollLock(v => !v)}
              title="Toggle Auto-Scroll Lock"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94A3B8',
                cursor: 'pointer',
              }}
            >
              {vm.autoScrollLock ? <Lock size={14} /> : <Unlock size={14} />}
            </button>
          </div>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px',
            fontFamily: 'monospace',
            fontSize: '12px',
          }}
        >
          {vm.filteredLogs.length === 0 ? (
            <div style={{ color: '#64748B' }}>No execution logs matching current filter.</div>
          ) : (
            vm.filteredLogs.map(log => (
              <div
                key={log.id}
                onClick={() => vm.setSelectedLogId(log.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '4px 6px',
                  borderRadius: 4,
                  cursor: 'pointer',
                  backgroundColor: vm.selectedLog?.id === log.id ? '#1E293B' : 'transparent',
                }}
              >
                <ChevronRight size={12} color="#64748B" />
                <span style={{ color: '#64748B' }}>{log.timestamp.slice(11, 19)}</span>
                <span
                  style={{
                    color:
                      log.severity === 'ERROR'
                        ? '#EF4444'
                        : log.severity === 'WARN'
                          ? '#F59E0B'
                          : '#38BDF8',
                  }}
                >
                  [{log.severity}]
                </span>
                <span>{log.message}</span>
              </div>
            ))
          )}
        </div>

        {vm.selectedLog && (
          <div
            style={{
              borderTop: '1px solid #1E293B',
              padding: '10px 14px',
              backgroundColor: '#020617',
              maxHeight: '180px',
              overflowY: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 6,
                fontSize: '12px',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldAlert size={14} color="#E31E24" /> Masked JSON / Diagnostic Inspector
              </span>
              <button
                type="button"
                onClick={() => vm.setSelectedLogId(null)}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
            <pre style={{ margin: 0, fontSize: '11px', color: '#CBD5E1' }}>
              {maskSensitiveJson(vm.selectedLog.payload)}
            </pre>
          </div>
        )}
      </section>
    </div>
  );
};
