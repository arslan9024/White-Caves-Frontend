import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Metrics100Explorer, type MetricItem } from './Metrics100Explorer';

vi.mock('../../../context/CurrencyContext', () => ({
  default: () => ({
    currency: 'AED',
    formatPrice: (val: number) => `AED ${val.toLocaleString()}`,
  }),
}));

vi.mock('../../../context/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en' }),
}));

const CATEGORIES = [
  'UNIT_ECONOMICS',
  'MOATS_USP',
  'GROWTH_FUNNEL',
  'SALES_VELOCITY',
  'AI_OPS',
  'STRATEGY',
] as const;

const MOCK_100_METRICS: MetricItem[] = Array.from({ length: 100 }, (_, idx) => {
  const num = String(idx + 1).padStart(3, '0');
  const category = CATEGORIES[idx % CATEGORIES.length];
  return {
    code: `M${num}`,
    name: `Strategic Metric ${num}`,
    category,
    floorOwner: `Floor 0${(idx % 9) + 1} · Ops`,
    formulaText: `num_${num} / den_${num}`,
    benchmarkTarget: '>= 10',
    unit: idx % 2 === 0 ? 'AED' : '%',
    value: (idx + 1) * 100,
    source: 'PRISMA_LIVE',
  };
});

describe('Metrics100Explorer', () => {
  it('renders all 100 metrics and filters by category', () => {
    render(<Metrics100Explorer metrics={MOCK_100_METRICS} />);
    expect(screen.getByText('M001')).toBeTruthy();
    expect(screen.getByText('M100')).toBeTruthy();

    fireEvent.click(screen.getByText('Strategy'));
    expect(screen.queryByText('M001')).toBeNull();
    expect(screen.getByText('M006')).toBeTruthy();
  });

  it('opens MetricFormulaDrawer when a metric card is clicked', () => {
    render(<Metrics100Explorer metrics={MOCK_100_METRICS} />);
    fireEvent.click(screen.getByText('M001'));
    expect(screen.getByText('Executable Formula')).toBeTruthy();
    expect(screen.getByText('num_001 / den_001')).toBeTruthy();
  });
});
