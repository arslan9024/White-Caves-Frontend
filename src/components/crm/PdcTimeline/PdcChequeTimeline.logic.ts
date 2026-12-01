export type PdcStatus = 'CLEARED' | 'UPCOMING_7D' | 'BOUNCED' | 'SCHEDULED';

export interface PdcChequeItem {
  id: string;
  chequeNo: string;
  dueDate: string;
  amountAed: number;
  status: PdcStatus;
}

export function getPdcBadgeColor(status: PdcStatus): string {
  switch (status) {
    case 'CLEARED':
      return 'bg-emerald-500/10 text-emerald-600';
    case 'UPCOMING_7D':
      return 'bg-amber-500/10 text-amber-600';
    case 'BOUNCED':
      return 'bg-[var(--wc-red-soft)] text-[var(--wc-red)]';
    default:
      return 'bg-slate-500/10 text-slate-500';
  }
}
