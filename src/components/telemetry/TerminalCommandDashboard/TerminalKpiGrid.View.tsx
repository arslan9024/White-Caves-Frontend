/**
 * TerminalKpiGrid.View.tsx
 * 2x2 Tabular KPI Stats grid for TerminalCommandDashboard.
 */
import React from 'react';
import { terminalStyles } from './TerminalCommandDashboard.style';

export interface TerminalKpiGridProps {
  sent: number;
  delivered: number;
  replied: number;
  failed: number;
}

export const TerminalKpiGridView: React.FC<TerminalKpiGridProps> = ({
  sent,
  delivered,
  replied,
  failed,
}) => (
  <div style={terminalStyles.kpiGrid}>
    {[
      { label: 'Sent', value: sent, color: '#0F172A' },
      { label: 'Delivered', value: delivered, color: '#15803D' },
      { label: 'Replied', value: replied, color: '#1D4ED8' },
      { label: 'Failed / Blocked', value: failed, color: '#E31E24' },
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
);
