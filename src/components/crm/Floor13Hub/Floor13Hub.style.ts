export const floor13Styles = {
  container: 'p-6 space-y-6 bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen',
  header:
    'flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4',
  title: 'text-2xl font-bold tracking-tight text-[var(--text-primary)]',
  badge:
    'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--wc-red-soft)] text-[var(--wc-red)] border border-[var(--border-accent)]',
  bentoGrid: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4',
  bentoCard:
    'p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--wc-red)] transition-colors cursor-pointer',
  sanctumGrid: 'grid grid-cols-1 md:grid-cols-3 gap-4',
  sanctumCard: 'p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]',
} as const;
