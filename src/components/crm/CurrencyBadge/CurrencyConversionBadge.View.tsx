import React from 'react';
import { convertFromAed, type SecondaryCurrency } from './CurrencyConversionBadge.fp';

export interface CurrencyConversionBadgeViewProps {
  amountAed: number;
  secondary?: SecondaryCurrency;
}

export const CurrencyConversionBadgeView: React.FC<CurrencyConversionBadgeViewProps> = ({
  amountAed,
  secondary = 'USD',
}) => {
  const converted = convertFromAed(amountAed, secondary);
  return (
    <span
      dir="ltr"
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
    >
      <strong>AED {amountAed.toLocaleString('en-AE')}</strong>
      <span className="text-[var(--text-muted)]">
        (≈ {secondary} {converted.toLocaleString('en-US')})
      </span>
    </span>
  );
};

export default CurrencyConversionBadgeView;
