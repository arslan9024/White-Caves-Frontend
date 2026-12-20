// src/features/whatsapp/ninaStageUi.fp.ts (< 350 lines | AEG-042)
// @public-api (consumed by src/components/WhatsApp/NinaThreadIntelligenceBar.tsx)
export type OutreachStep =
  'STEP_1_GREETING' | 'STEP_2_ICEBREAKER' | 'AWAITING_CLIENT_REPLY' | 'STEP_3_INQUIRY_READY';

export type LeadHeatTier = 'ICE_COLD' | 'COLD' | 'WARM' | 'HOT';

export function formatOutreachStepBadge(step: OutreachStep): { label: string; gated: boolean } {
  switch (step) {
    case 'STEP_1_GREETING':
      return { label: '1. Greeting', gated: false };
    case 'STEP_2_ICEBREAKER':
      return { label: '2. Ice-Breaker', gated: false };
    case 'AWAITING_CLIENT_REPLY':
      return { label: 'Gated: Awaiting Reply', gated: true };
    case 'STEP_3_INQUIRY_READY':
      return { label: '3. Rent/Sale Inquiry', gated: false };
  }
}

export function formatCrossFleetBadge(
  relationship: 'NEVER_CONTACTED' | 'PREVIOUSLY_CONTACTED',
  priorSimCount: number
): { label: string; tone: 'new' | 'returning' } {
  if (relationship === 'NEVER_CONTACTED') {
    return { label: 'New Contact', tone: 'new' };
  }
  return { label: `Returning (${priorSimCount} SIMs)`, tone: 'returning' };
}

export function formatHeatPromotionReason(heatTier: LeadHeatTier, reason: string): string {
  return `[${heatTier}] ${reason}`;
}

export function formatMasterRoutingBadge(heatTier: LeadHeatTier): string {
  if (heatTier === 'WARM' || heatTier === 'HOT') {
    return 'Master (+971 50 *** 0056)';
  }
  return 'Hunter Fleet';
}
