/**
 * Pure functional Light / Dark theme tokens for White Caves CRM.
 * Ensures full contrast in both Light (#FFFFFF) and Dark (#0F172A) modes.
 */

export type ThemeMode = 'light' | 'dark';

export interface ThemeTokenSet {
  surfacePrimary: string;
  surfaceSecondary: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  borderSubtle: string;
  brandAccent: string;
}

const LIGHT_TOKENS: ThemeTokenSet = {
  surfacePrimary: '#FFFFFF',
  surfaceSecondary: '#F8FAFC',
  surfaceElevated: '#F1F5F9',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  borderSubtle: '#E2E8F0',
  brandAccent: '#EF4444',
};

const DARK_TOKENS: ThemeTokenSet = {
  surfacePrimary: '#0F172A',
  surfaceSecondary: '#1E293B',
  surfaceElevated: '#334155',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  borderSubtle: '#334155',
  brandAccent: '#EF4444',
};

export function getThemeTokens(mode: ThemeMode): ThemeTokenSet {
  return mode === 'dark' ? DARK_TOKENS : LIGHT_TOKENS;
}

export function applyThemeCssVariables(mode: ThemeMode, root?: HTMLElement | null): void {
  const target = root ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (!target) return;
  const tokens = getThemeTokens(mode);
  target.style.setProperty('--wc-surface-primary', tokens.surfacePrimary);
  target.style.setProperty('--wc-surface-secondary', tokens.surfaceSecondary);
  target.style.setProperty('--wc-surface-elevated', tokens.surfaceElevated);
  target.style.setProperty('--wc-text-primary', tokens.textPrimary);
  target.style.setProperty('--wc-text-secondary', tokens.textSecondary);
  target.style.setProperty('--wc-border-subtle', tokens.borderSubtle);
  target.style.setProperty('--wc-brand-accent', tokens.brandAccent);
}
