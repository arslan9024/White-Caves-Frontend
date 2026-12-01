export type SecondaryCurrency = 'USD' | 'EUR' | 'INR' | 'PKR';

const AED_RATES: Record<SecondaryCurrency, number> = {
  USD: 0.2723,
  EUR: 0.251,
  INR: 22.85,
  PKR: 75.8,
};

export function convertFromAed(amountAed: number, target: SecondaryCurrency): number {
  return Math.round(amountAed * AED_RATES[target]);
}
