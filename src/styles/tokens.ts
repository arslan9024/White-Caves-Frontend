/**
 * tokens.ts — White Caves Master Design Token System
 * Strict White Caves Red (#E31E24) & Crisp White (#FFFFFF) Luxury Architecture.
 * Standardized 4px grid spacing, locked typography, border-radii, elevation, and z-index hierarchy.
 * @compliance AEG-042 (<350 lines), AEG-041 (Context Triad)
 */

export const BRAND_COLORS = {
  primary: '#E31E24',
  primaryHover: '#C4151B',
  primaryActive: '#A70F14',
  primarySubtle: 'rgba(227, 30, 36, 0.08)',
  primaryGlow: 'rgba(227, 30, 36, 0.25)',
  primaryBorder: 'rgba(227, 30, 36, 0.18)',

  white: '#FFFFFF',
  surfaceLight: '#F8FAFC',
  surfaceCard: '#FFFFFF',
  surfaceSubtle: '#F1F5F9',

  slate900: '#0F172A',
  slate800: '#1E293B',
  slate700: '#334155',
  slate600: '#475569',
  slate500: '#64748B',
  slate400: '#94A3B8',
  slate300: '#CBD5E1',
  slate200: '#E2E8F0',
  slate100: '#F1F5F9',
  slate50: '#F8FAFC',

  success: '#10B981',
  successLight: 'rgba(16, 185, 129, 0.1)',
  warning: '#F59E0B',
  warningLight: 'rgba(245, 158, 11, 0.1)',
  danger: '#E31E24',
  dangerLight: 'rgba(227, 30, 36, 0.1)',
  info: '#3B82F6',
  infoLight: 'rgba(59, 130, 246, 0.1)',
} as const;

export const SPACING = {
  0: '0px',
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  7: '28px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
  20: '80px',
} as const;

export const TYPOGRAPHY = {
  fontFamily: {
    heading: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', monospace",
  },
  fontSize: {
    xs: '0.75rem', // 12px
    sm: '0.875rem', // 14px
    base: '1rem', // 16px
    lg: '1.125rem', // 18px
    xl: '1.25rem', // 20px
    '2xl': '1.5rem', // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem', // 36px
  },
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    black: '900',
  },
  lineHeight: {
    tight: '1.2',
    snug: '1.375',
    normal: '1.5',
    relaxed: '1.625',
  },
} as const;

export const RADIUS = {
  none: '0px',
  sm: '4px',
  input: '8px',
  card: '12px',
  drawer: '16px',
  modal: '16px',
  pill: '9999px',
} as const;

export const SHADOWS = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.05)',
  luxury: '0 20px 40px -15px rgba(15, 23, 42, 0.07)',
  redGlow: '0 0 20px rgba(227, 30, 36, 0.2)',
  redGlowStrong: '0 0 30px rgba(227, 30, 36, 0.35)',
} as const;

export const Z_INDEX_SCALE = {
  base: 1,
  dropdown: 10,
  sticky: 20,
  sidebar: 30,
  header: 40,
  drawer: 50,
  modal: 60,
  toast: 70,
  sovereign: 100,
} as const;

export const TRANSITIONS = {
  fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
  normal: '250ms cubic-bezier(0.4, 0, 0.2, 1)',
  spring: '350ms cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

export const TOKENS = {
  colors: BRAND_COLORS,
  spacing: SPACING,
  typography: TYPOGRAPHY,
  radius: RADIUS,
  shadows: SHADOWS,
  zIndex: Z_INDEX_SCALE,
  transitions: TRANSITIONS,
} as const;

export default TOKENS;
