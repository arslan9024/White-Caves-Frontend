/**
 * TerminalCommandDashboard.style.ts
 * Brand Palette: Red #E31E24, Pure White #FFFFFF, Deep Slate #0F172A.
 */
import type { CSSProperties } from 'react';

export const terminalStyles = {
  container: (leftWidthPct: number): CSSProperties => ({
    display: 'grid',
    gridTemplateColumns: `${leftWidthPct}% 6px ${100 - leftWidthPct - 0.5}%`,
    height: '100vh',
    maxHeight: '100vh',
    minHeight: 0,
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    overflow: 'hidden',
  }),
  leftPane: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '12px',
    height: '100%',
    minHeight: 0,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    borderRight: '1px solid #E2E8F0',
  } satisfies CSSProperties,
  resizer: {
    backgroundColor: '#E2E8F0',
    cursor: 'col-resize',
  } satisfies CSSProperties,
  rightPane: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    minHeight: 0,
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    overflow: 'hidden',
  } satisfies CSSProperties,
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: '8px',
  } satisfies CSSProperties,
  kpiCard: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#F8FAFC',
  } satisfies CSSProperties,
  primaryBtn: {
    backgroundColor: '#E31E24',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 12px',
    fontWeight: 600,
    cursor: 'pointer',
  } satisfies CSSProperties,
  secondaryBtn: {
    backgroundColor: '#0F172A',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 12px',
    fontWeight: 600,
    cursor: 'pointer',
  } satisfies CSSProperties,
};
