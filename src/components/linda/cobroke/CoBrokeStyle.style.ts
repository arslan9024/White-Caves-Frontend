import { CSSProperties } from 'react';

export interface CoBrokeStyles {
  container: (isDark: boolean) => CSSProperties;
  headerBox: (isDark: boolean) => CSSProperties;
  titleRow: CSSProperties;
  title: (isDark: boolean) => CSSProperties;
  subtitle: (isDark: boolean) => CSSProperties;
  statsRow: CSSProperties;
  statCard: (isDark: boolean) => CSSProperties;
  statValue: (isDark: boolean, color?: string) => CSSProperties;
  statLabel: (isDark: boolean) => CSSProperties;
  filterBar: (isDark: boolean) => CSSProperties;
  filterGroup: CSSProperties;
  filterLabel: (isDark: boolean) => CSSProperties;
  pillButton: (isActive: boolean, isDark: boolean) => CSSProperties;
  syncButton: (syncing: boolean) => CSSProperties;
  threadList: CSSProperties;
  threadCard: (isDark: boolean) => CSSProperties;
  threadCardHeader: CSSProperties;
  agentInfo: CSSProperties;
  agentName: (isDark: boolean) => CSSProperties;
  agentPhone: (isDark: boolean) => CSSProperties;
  badge: (bg: string, color: string) => CSSProperties;
  messageBox: (isDark: boolean) => CSSProperties;
  detailsGrid: CSSProperties;
  detailItem: (isDark: boolean) => CSSProperties;
  actionRow: CSSProperties;
  formIButton: (sent: boolean) => CSSProperties;
  statusAlert: (isDark: boolean) => CSSProperties;
}

export const styles: CoBrokeStyles = {
  container: isDark => ({
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    width: '100%',
  }),
  headerBox: isDark => ({
    background: isDark ? 'rgba(15, 23, 42, 0.85)' : '#FFFFFF',
    border: isDark ? '1px solid rgba(148, 163, 184, 0.2)' : '1px solid #E2E8F0',
    borderRadius: 12,
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  }),
  titleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  title: isDark => ({
    fontSize: 18,
    fontWeight: 800,
    color: isDark ? '#F8FAFC' : '#0F172A',
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  }),
  subtitle: isDark => ({
    fontSize: 13,
    color: isDark ? '#94A3B8' : '#64748B',
    margin: '4px 0 0 0',
  }),
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: 10,
  },
  statCard: isDark => ({
    background: isDark ? 'rgba(30, 41, 59, 0.5)' : '#F8FAFC',
    border: isDark ? '1px solid rgba(148, 163, 184, 0.15)' : '1px solid #E2E8F0',
    borderRadius: 8,
    padding: '10px 14px',
  }),
  statValue: (isDark, color) => ({
    fontSize: 20,
    fontWeight: 700,
    color: color || (isDark ? '#F1F5F9' : '#0F172A'),
    margin: 0,
  }),
  statLabel: isDark => ({
    fontSize: 11,
    color: isDark ? '#94A3B8' : '#64748B',
    margin: '2px 0 0 0',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  }),
  filterBar: isDark => ({
    display: 'flex',
    flexWrap: 'wrap',
    gap: 12,
    alignItems: 'center',
    background: isDark ? 'rgba(15, 23, 42, 0.6)' : '#F8FAFC',
    border: isDark ? '1px solid rgba(148, 163, 184, 0.15)' : '1px solid #E2E8F0',
    borderRadius: 8,
    padding: 10,
  }),
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  filterLabel: isDark => ({
    fontSize: 12,
    fontWeight: 700,
    color: isDark ? '#CBD5E1' : '#475569',
  }),
  pillButton: (isActive, isDark) => ({
    background: isActive ? '#EF4444' : isDark ? 'rgba(30, 41, 59, 0.7)' : '#FFFFFF',
    color: isActive ? '#FFFFFF' : isDark ? '#E2E8F0' : '#334155',
    border: isActive
      ? '1px solid #EF4444'
      : isDark
        ? '1px solid rgba(148, 163, 184, 0.2)'
        : '1px solid #CBD5E1',
    borderRadius: 6,
    padding: '4px 10px',
    fontSize: 11,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  }),
  syncButton: syncing => ({
    background: syncing ? '#94A3B8' : '#25D366',
    color: '#022C22',
    border: 'none',
    borderRadius: 8,
    padding: '8px 14px',
    fontSize: 12,
    fontWeight: 700,
    cursor: syncing ? 'not-allowed' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  }),
  threadList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  threadCard: isDark => ({
    background: isDark ? 'rgba(15, 23, 42, 0.8)' : '#FFFFFF',
    border: isDark ? '1px solid rgba(148, 163, 184, 0.2)' : '1px solid #E2E8F0',
    borderRadius: 10,
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  }),
  threadCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 8,
  },
  agentInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  agentName: isDark => ({
    fontSize: 14,
    fontWeight: 700,
    color: isDark ? '#F8FAFC' : '#0F172A',
    margin: 0,
  }),
  agentPhone: isDark => ({
    fontSize: 12,
    color: isDark ? '#94A3B8' : '#64748B',
    margin: 0,
    fontFamily: 'monospace',
  }),
  badge: (bg, color) => ({
    background: bg,
    color: color,
    borderRadius: 6,
    padding: '4px 8px',
    fontSize: 11,
    fontWeight: 700,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
  }),
  messageBox: isDark => ({
    background: isDark ? 'rgba(30, 41, 59, 0.4)' : '#F1F5F9',
    borderLeft: '3px solid #25D366',
    padding: '8px 12px',
    borderRadius: 4,
    fontSize: 12,
    color: isDark ? '#E2E8F0' : '#1E293B',
    fontStyle: 'italic',
  }),
  detailsGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 12,
  },
  detailItem: isDark => ({
    fontSize: 12,
    color: isDark ? '#94A3B8' : '#64748B',
  }),
  actionRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    paddingTop: 8,
    borderTop: '1px solid rgba(148, 163, 184, 0.15)',
  },
  formIButton: sent => ({
    background: sent ? '#10B981' : '#3B82F6',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 6,
    padding: '6px 12px',
    fontSize: 11,
    fontWeight: 700,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  }),
  statusAlert: isDark => ({
    background: isDark ? 'rgba(37, 99, 235, 0.2)' : '#EFF6FF',
    border: '1px solid #3B82F6',
    color: isDark ? '#93C5FD' : '#1E40AF',
    borderRadius: 8,
    padding: '8px 14px',
    fontSize: 12,
    fontWeight: 600,
  }),
};
