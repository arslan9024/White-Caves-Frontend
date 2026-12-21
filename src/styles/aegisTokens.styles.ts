// ============================================================================
// FILE: White-Caves-Frontend/src/styles/aegisTokens.styles.ts
// AEGIS V6.0 | Centralized Tailwind Design Tokens (< 150 lines, AEG-042)
// ============================================================================

export const AEGIS_SHELL = {
  root: 'h-dvh w-screen overflow-hidden flex flex-col bg-slate-50 dark:bg-slate-950',
  topNav: 'shrink-0 h-14 z-40 border-b border-slate-200 dark:border-slate-800',
  body: 'flex-1 min-h-0 flex overflow-hidden',
  sidebar: 'shrink-0 h-full overflow-y-auto overscroll-contain',
  main: 'flex-1 min-w-0 flex flex-col overflow-hidden bg-white dark:bg-slate-950',
  contentBody: 'flex-1 min-w-0 h-full overflow-y-auto overscroll-contain p-4 md:p-6',
} as const;

export const AEGIS_CARD = {
  base: 'rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-950',
  compact:
    'rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-950',
  header: 'border-b border-slate-200 px-4 py-3 dark:border-slate-800',
} as const;

export const AEGIS_TABLE = {
  wrapper:
    'w-full overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-950',
  table: 'w-full text-left text-xs',
  thead:
    'sticky top-0 z-10 border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400',
  th: 'px-4 py-3 font-semibold',
  tbody: 'divide-y divide-slate-200 dark:divide-slate-800',
} as const;

export const AEGIS_BADGE = {
  base: 'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
  success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  danger: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300',
  neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
} as const;

export const AEGIS_MODAL = {
  backdrop:
    'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm',
  card: 'w-full max-w-lg max-h-[85dvh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden dark:border-slate-800 dark:bg-slate-950',
  header:
    'flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800',
  body: 'flex-1 overflow-y-auto px-5 py-4 space-y-4',
  footer:
    'flex shrink-0 items-center justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800',
} as const;
