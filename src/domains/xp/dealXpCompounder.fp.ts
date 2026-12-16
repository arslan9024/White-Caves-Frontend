/**
 * Pure functional compounding 100% Deal Lifecycle XP Engine (1,000 XP base).
 * Tracks Floor 6 (Sales & Leasing) XP, Floor 7 (Property Inventory) XP, and total Captain XP.
 */

export type DealStageId = 1 | 2 | 3 | 4 | 5 | 6;

export interface DealStageDefinition {
  stage: DealStageId;
  title: string;
  baseXp: number;
  compoundedPercent: number;
  floor: 6 | 7 | 10;
  signOff: string;
  unlocksOwnerContactTier?: boolean;
}

export interface CompletedStageInput {
  stage: DealStageId;
  onTimeBeforeClawback?: boolean;
  slaStreakCount?: number;
}

export interface DealXpSummary {
  baseXpTotal: number;
  multipliedXpTotal: number;
  compoundedPercent: number;
  floor6Xp: number;
  floor7Xp: number;
  totalCaptainXp: number;
  ownerContactTierUnlocked: boolean;
  completedStages: DealStageId[];
}

export const DEAL_LIFECYCLE_STAGES: readonly DealStageDefinition[] = [
  {
    stage: 1,
    title: 'Inventory Scouting & 5-Point Verification',
    baseXp: 100,
    compoundedPercent: 10,
    floor: 7,
    signOff: 'Mary',
    unlocksOwnerContactTier: true,
  },
  {
    stage: 2,
    title: 'Landlord Verification & Form A',
    baseXp: 150,
    compoundedPercent: 25,
    floor: 7,
    signOff: 'Mary',
  },
  {
    stage: 3,
    title: 'Qualified Lead & Viewing Logged',
    baseXp: 150,
    compoundedPercent: 40,
    floor: 6,
    signOff: 'Daisy / Claire Sinclair / Victoria Sterling',
  },
  {
    stage: 4,
    title: 'Offer, Negotiation & Form B/F/SPA',
    baseXp: 250,
    compoundedPercent: 65,
    floor: 6,
    signOff: 'Daisy / Claire Sinclair / Victoria Sterling',
  },
  {
    stage: 5,
    title: 'Ejari / NOC / DLD Transfer & Cheques',
    baseXp: 200,
    compoundedPercent: 85,
    floor: 6,
    signOff: 'Daisy / Claire Sinclair / Victoria Sterling',
  },
  {
    stage: 6,
    title: 'Invoice & 5% VAT Payment Cleared',
    baseXp: 150,
    compoundedPercent: 100,
    floor: 10,
    signOff: 'Floor 10 Finance Gate',
  },
] as const;

export function computeSlaMultiplier(onTimeBeforeClawback = false, slaStreakCount = 0): number {
  if (!onTimeBeforeClawback || slaStreakCount <= 0) return 1.0;
  if (slaStreakCount >= 4) return 1.25;
  if (slaStreakCount === 3) return 1.2;
  if (slaStreakCount === 2) return 1.15;
  return 1.1;
}

export function calculateDealXp(completed: readonly CompletedStageInput[]): DealXpSummary {
  const uniqueStages = new Map<DealStageId, CompletedStageInput>();
  for (const item of completed) {
    uniqueStages.set(item.stage, item);
  }

  let baseXpTotal = 0;
  let multipliedXpTotal = 0;
  let floor6Xp = 0;
  let floor7Xp = 0;
  let compoundedPercent = 0;
  let ownerContactTierUnlocked = false;
  const completedStages: DealStageId[] = [];

  for (const def of DEAL_LIFECYCLE_STAGES) {
    const input = uniqueStages.get(def.stage);
    if (!input) continue;

    completedStages.push(def.stage);
    baseXpTotal += def.baseXp;
    const multiplier = computeSlaMultiplier(input.onTimeBeforeClawback, input.slaStreakCount);
    const earned = Math.round(def.baseXp * multiplier);
    multipliedXpTotal += earned;

    if (def.floor === 7) {
      floor7Xp += earned;
    } else {
      floor6Xp += earned;
    }

    if (def.compoundedPercent > compoundedPercent) {
      compoundedPercent = def.compoundedPercent;
    }
    if (def.unlocksOwnerContactTier) {
      ownerContactTierUnlocked = true;
    }
  }

  return {
    baseXpTotal,
    multipliedXpTotal,
    compoundedPercent,
    floor6Xp,
    floor7Xp,
    totalCaptainXp: floor6Xp + floor7Xp,
    ownerContactTierUnlocked,
    completedStages,
  };
}
