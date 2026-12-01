export function calculateDecree43MaxIncreasePercent(
  currentRentAed: number,
  reraIndexAvgAed: number
): number {
  if (reraIndexAvgAed <= 0 || currentRentAed >= reraIndexAvgAed) return 0;
  const gapPercent = ((reraIndexAvgAed - currentRentAed) / reraIndexAvgAed) * 100;
  if (gapPercent <= 10) return 0;
  if (gapPercent <= 20) return 5;
  if (gapPercent <= 30) return 10;
  if (gapPercent <= 40) return 15;
  return 20;
}

export function calculateNewRenewalRentAed(
  currentRentAed: number,
  reraIndexAvgAed: number
): number {
  const pct = calculateDecree43MaxIncreasePercent(currentRentAed, reraIndexAvgAed);
  return Math.round(currentRentAed * (1 + pct / 100));
}
