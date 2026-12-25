import React, { useContext, useMemo, useState } from 'react';
import {
  Search,
  Activity,
  ShieldCheck,
  TrendingUp,
  Zap,
  Cpu,
  Compass,
  ArrowUpRight,
} from 'lucide-react';
import CurrencyContext from '../../../context/CurrencyContext';
import { useLanguage } from '../../../context/LanguageContext';
import { MetricFormulaDrawer } from './MetricFormulaDrawer';

export type MetricCategory =
  'UNIT_ECONOMICS' | 'MOATS_USP' | 'GROWTH_FUNNEL' | 'SALES_VELOCITY' | 'AI_OPS' | 'STRATEGY';

export interface MetricItem {
  readonly code: string;
  readonly name: string;
  readonly category: MetricCategory;
  readonly floorOwner: string;
  readonly formulaText: string;
  readonly benchmarkTarget: string;
  readonly unit: string;
  readonly value: number;
  readonly source: 'PRISMA_LIVE' | 'BENCHMARK_MODEL';
}

interface Metrics100ExplorerProps {
  readonly metrics: readonly MetricItem[];
}

const CATEGORY_TABS: readonly {
  id: 'ALL' | MetricCategory;
  labelEn: string;
  labelAr: string;
  icon: React.ReactNode;
}[] = [
  { id: 'ALL', labelEn: 'All 100', labelAr: 'الكل 100', icon: <Activity className="w-4 h-4" /> },
  {
    id: 'UNIT_ECONOMICS',
    labelEn: 'Unit Economics',
    labelAr: 'اقتصاديات الوحدة',
    icon: <TrendingUp className="w-4 h-4" />,
  },
  {
    id: 'MOATS_USP',
    labelEn: 'Moats & USPs',
    labelAr: 'المزايا التنافسية',
    icon: <ShieldCheck className="w-4 h-4" />,
  },
  {
    id: 'GROWTH_FUNNEL',
    labelEn: 'Growth & Funnel',
    labelAr: 'النمو والقمع',
    icon: <Zap className="w-4 h-4" />,
  },
  {
    id: 'SALES_VELOCITY',
    labelEn: 'Sales Velocity',
    labelAr: 'سرعة المبيعات',
    icon: <ArrowUpRight className="w-4 h-4" />,
  },
  {
    id: 'AI_OPS',
    labelEn: 'AI & Ops',
    labelAr: 'الذكاء الاصطناعي والعمليات',
    icon: <Cpu className="w-4 h-4" />,
  },
  {
    id: 'STRATEGY',
    labelEn: 'Strategy',
    labelAr: 'الاستراتيجية',
    icon: <Compass className="w-4 h-4" />,
  },
];

export const Metrics100Explorer: React.FC<Metrics100ExplorerProps> = ({ metrics }) => {
  const currencyCtx = useContext(CurrencyContext);
  const currency = currencyCtx?.currency ?? 'AED';
  const formatPrice = currencyCtx?.formatPrice ?? ((v: number) => `AED ${v.toLocaleString()}`);
  const { language } = useLanguage();
  const isRtl = language === 'ar';

  const [activeTab, setActiveTab] = useState<'ALL' | MetricCategory>('ALL');
  const [query, setQuery] = useState('');
  const [selectedMetric, setSelectedMetric] = useState<MetricItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return metrics.filter(m => {
      const matchesTab = activeTab === 'ALL' || m.category === activeTab;
      const matchesQuery =
        !q ||
        m.code.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.floorOwner.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [metrics, activeTab, query]);

  const formatMetricValue = (item: MetricItem): string => {
    if (item.unit === 'AED') return formatPrice(item.value);
    if (item.unit === '%') return `${item.value.toFixed(1)}%`;
    return `${item.value.toLocaleString()} ${item.unit}`;
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#E31E24]">
            AEGIS V6.0 · {currency}
          </span>
          <h2 className="text-2xl font-bold text-[#0F172A]">
            {isRtl
              ? 'مصفوفة القيادة التنفيذية (100 مقياس)'
              : 'Executive Command Matrix (100 Metrics)'}
          </h2>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute top-3 left-3" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={isRtl ? 'ابحث بالكود أو الاسم...' : 'Search M001, LTV, Floor...'}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#E31E24]/30"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORY_TABS.map(tab => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#E31E24] text-white shadow-sm'
                  : 'bg-slate-100 text-[#0F172A] hover:bg-slate-200'
              }`}
            >
              {tab.icon}
              <span>{isRtl ? tab.labelAr : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map(item => (
          <button
            key={item.code}
            type="button"
            onClick={() => setSelectedMetric(item)}
            className="text-left p-4 rounded-xl border border-slate-200 hover:border-[#E31E24] hover:shadow-md transition-all bg-white group"
          >
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-mono font-bold text-[#E31E24]">{item.code}</span>
              <span className="text-slate-400 truncate max-w-[140px]">{item.floorOwner}</span>
            </div>
            <div className="font-semibold text-sm text-[#0F172A] group-hover:text-[#E31E24] line-clamp-1">
              {item.name}
            </div>
            <div className="mt-2 text-xl font-bold text-[#0F172A]">{formatMetricValue(item)}</div>
            <div className="mt-1 text-[11px] text-slate-500">Target: {item.benchmarkTarget}</div>
          </button>
        ))}
      </div>

      {selectedMetric && (
        <MetricFormulaDrawer metric={selectedMetric} onClose={() => setSelectedMetric(null)} />
      )}
    </div>
  );
};
