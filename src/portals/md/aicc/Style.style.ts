/**
 * Style.style.ts — Styles for AICC-Sanctum Visual Command Center
 * Perfect Ultra-Luxury Theme: White Caves Red (#E31E24), Deep Slate (#0F172A / #1E293B), Crisp White (#FFFFFF).
 * High-performance Tailwind utility maps with glassmorphism, glowing accents, and ergonomic hierarchy.
 * @compliance AEG-042 (<350 lines)
 */

export const styles = {
  container:
    'min-h-screen bg-[#0F172A] text-slate-100 flex flex-col font-sans selection:bg-[#E31E24] selection:text-white',
  header:
    'border-b border-slate-800/80 bg-[#1E293B]/85 backdrop-blur-xl px-6 py-4 flex items-center justify-between sticky top-0 z-[40] shadow-sm',
  titleGroup: 'flex items-center gap-3',
  badge:
    'px-2.5 py-1 text-xs font-bold uppercase tracking-wider bg-[#E31E24]/20 text-[#E31E24] border border-[#E31E24]/30 rounded-md shadow-[0_0_12px_rgba(227,30,36,0.2)]',
  h1: 'text-xl font-bold tracking-tight text-white flex items-center gap-2 font-heading',
  subtitle: 'text-xs text-slate-400 font-medium',

  // Executive COO Card
  execCard:
    'flex items-center gap-4 bg-slate-900/90 border border-slate-700/60 rounded-xl px-4 py-2.5 shadow-xl shadow-black/30 hover:border-[#E31E24]/40 transition duration-300',
  execAvatar:
    'w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white shadow-inner bg-gradient-to-br from-[#E31E24] to-[#991B1B]',
  execInfo: 'flex flex-col',
  execLabel: 'text-[10px] font-semibold text-[#E31E24] uppercase tracking-wider',
  execName: 'text-sm font-bold text-white',
  execSub: 'text-xs text-slate-400 font-mono',
  execPill:
    'px-2 py-0.5 text-[10px] font-semibold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-full',

  // Metrics Bar
  metricsGrid: 'grid grid-cols-2 md:grid-cols-4 gap-4 px-6 py-4',
  metricCard:
    'bg-[#1E293B]/60 border border-slate-800/80 rounded-xl p-4 flex flex-col backdrop-blur hover:border-[#E31E24]/30 transition duration-300 hover:shadow-lg hover:shadow-black/20',
  metricLabel: 'text-xs text-slate-400 uppercase tracking-wider font-semibold',
  metricValue: 'text-2xl font-black text-white mt-1 tracking-tight',
  metricSub: 'text-[11px] text-slate-400 mt-0.5',

  // Main Content
  main: 'flex-1 px-6 py-4 flex flex-col lg:flex-row gap-6',
  deptList: 'lg:w-80 flex flex-col gap-2 shrink-0',
  deptItem:
    'p-3.5 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-center justify-between',
  deptItemActive:
    'bg-[#E31E24]/10 border-[#E31E24] text-white shadow-lg shadow-[#E31E24]/10 ring-1 ring-[#E31E24]/40',
  deptItemInactive:
    'bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200 hover:bg-slate-800/50',

  // Agent Board
  board: 'flex-1 flex flex-col gap-4',
  boardHeader: 'flex items-center justify-between pb-3 border-b border-slate-800/80',
  directorBanner:
    'p-4 rounded-xl border border-slate-800/80 bg-[#1E293B]/40 flex items-center justify-between backdrop-blur shadow-inner',

  // Managers Grid
  managersGrid: 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4',
  managerCard:
    'p-4 rounded-xl border border-slate-800/80 bg-[#1E293B]/40 hover:border-[#E31E24]/40 hover:bg-[#1E293B]/60 transition-all duration-200 flex flex-col justify-between gap-3 relative group hover:shadow-xl hover:shadow-black/20',
  cardTop: 'flex items-start justify-between gap-2',
  slotBadge:
    'w-6 h-6 rounded-full bg-slate-800 text-slate-400 text-xs font-bold flex items-center justify-center shrink-0 border border-slate-700',
  agentName: 'font-bold text-white text-sm group-hover:text-[#E31E24] transition duration-200',
  roleTitle: 'text-xs text-slate-400 line-clamp-2 mt-0.5 font-medium',
  tagList: 'flex flex-wrap gap-1 mt-2',
  toolTag:
    'px-1.5 py-0.5 text-[10px] bg-slate-800/80 text-slate-300 rounded border border-slate-700/60 font-mono',
  slaPill: 'text-[10px] text-amber-400 flex items-center gap-1 mt-1 font-mono font-medium',

  // Action Buttons
  btnPrimary:
    'px-3.5 py-1.5 text-xs font-semibold bg-[#E31E24] hover:bg-[#C4151B] text-white rounded-lg transition duration-200 shadow-md shadow-[#E31E24]/20 flex items-center gap-1.5',
  btnSecondary:
    'px-3.5 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition duration-200 border border-slate-700 flex items-center gap-1.5',
};
