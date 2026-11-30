/**
 * CampaignHubStyle.style.ts
 * Tailwind style constants for CampaignHub (White Caves brand: #EF4444 / #0F172A / #FFFFFF).
 */

import type { CampaignLeadStatus } from './CampaignHubData.data';

export const CAMPAIGN_HUB_STYLES = {
  container: 'min-h-screen bg-slate-50 text-[#0F172A] p-4 sm:p-6 space-y-6',
  headerCard:
    'bg-[#FFFFFF] border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4',
  title: 'text-xl sm:text-2xl font-bold text-[#0F172A] flex items-center gap-2.5',
  subtitle: 'text-sm text-slate-500 mt-1',
  actionsRow: 'flex flex-wrap items-center gap-2.5',
  primaryBtn:
    'inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#EF4444] hover:bg-red-600 text-[#FFFFFF] text-sm font-semibold transition-colors disabled:opacity-50',
  secondaryBtn:
    'inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-[#FFFFFF] text-sm font-semibold transition-colors disabled:opacity-50',
  outlineBtn:
    'inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-[#FFFFFF] hover:bg-slate-50 text-[#0F172A] text-sm font-medium transition-colors disabled:opacity-50',
  tabsBar: 'flex flex-wrap gap-2 border-b border-slate-200 pb-3',
  tabActive:
    'px-4 py-2 rounded-lg bg-[#0F172A] text-[#FFFFFF] text-sm font-semibold shadow-sm transition-colors',
  tabInactive:
    'px-4 py-2 rounded-lg bg-[#FFFFFF] border border-slate-200 text-slate-600 hover:text-[#0F172A] hover:border-slate-300 text-sm font-medium transition-colors',
  tableCard: 'bg-[#FFFFFF] border border-slate-200 rounded-xl shadow-sm overflow-hidden',
  tableHeader:
    'bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold uppercase tracking-wider text-slate-500',
  tableRow: 'border-b border-slate-100 hover:bg-slate-50/80 transition-colors',
  statusSelect:
    'text-xs font-semibold rounded-md border border-slate-200 px-2.5 py-1 bg-[#FFFFFF] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EF4444]',
  modalBackdrop:
    'fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4',
  modalPanel:
    'bg-[#FFFFFF] rounded-xl border border-slate-200 shadow-xl w-full max-w-xl p-6 space-y-4',
} as const;

export const STATUS_BADGE_CLASSES: Record<CampaignLeadStatus, string> = {
  NEW: 'bg-slate-100 text-slate-700',
  CONTACTED: 'bg-blue-50 text-blue-700',
  REPLIED: 'bg-amber-50 text-amber-700',
  QUALIFIED: 'bg-emerald-50 text-emerald-700',
  CONVERTED: 'bg-green-100 text-green-800',
  BOUNCED: 'bg-red-50 text-[#EF4444]',
  UNSUBSCRIBED: 'bg-slate-200 text-slate-600',
};
