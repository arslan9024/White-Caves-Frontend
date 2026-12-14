// White-Caves-Frontend/src/domains/deal/deal.queries.ts (< 350 lines | AEG-041 & AEG-042)
import type { DealStage } from './deal.store';

export interface DealSnapshot {
  readonly dealId: string;
  readonly kind: 'LEASING' | 'SALE';
  readonly stage: DealStage;
  readonly amountAed: number;
  readonly chequesCount: number;
  readonly formSigned: boolean;
}

export type DealAction =
  | { readonly type: 'ACCEPT_OFFER'; readonly amountAed: number }
  | { readonly type: 'SIGN_RERA_FORM' }
  | { readonly type: 'LOCK_FUNDS'; readonly chequesCount: number }
  | { readonly type: 'COMPLETE_TRANSFER' }
  | { readonly type: 'CANCEL'; readonly reason: string };

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';
export const DEAL_QUERY_KEYS = {
  all: ['deals'] as const,
  detail: (id: string) => ['deals', id] as const,
};

export async function fetchDeals(): Promise<readonly DealSnapshot[]> {
  const res = await fetch(`${API_BASE}/deals`);
  if (!res.ok) throw new Error(`DEALS_FETCH_FAILED:${res.status}`);
  return (await res.json()) as readonly DealSnapshot[];
}

export async function transitionDeal(dealId: string, action: DealAction): Promise<DealSnapshot> {
  const res = await fetch(`${API_BASE}/deals/${dealId}/transition`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(action),
  });
  if (!res.ok) throw new Error(`DEAL_TRANSITION_FAILED:${res.status}`);
  return (await res.json()) as DealSnapshot;
}
