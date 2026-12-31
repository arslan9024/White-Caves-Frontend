import React, { useEffect, useState } from 'react';
import { TrendingUp, Users, Banknote, Target } from 'lucide-react';

export interface SocialRoiAttributionCardProps {
  readonly adSpendAed?: number;
  readonly lindaLeads?: number;
  readonly closedDeals?: number;
  readonly grossCommissionAed?: number;
}

export const SocialRoiAttributionCard: React.FC<SocialRoiAttributionCardProps> = ({
  adSpendAed = 4500,
  lindaLeads = 68,
  closedDeals = 3,
  grossCommissionAed = 96000,
}) => {
  const [metrics, setMetrics] = useState({
    adSpendAed,
    lindaLeads,
    closedDeals,
    grossCommissionAed,
  });

  useEffect(() => {
    fetch('/api/marketing/social/attribution')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (data && typeof data.lindaLeads === 'number') {
          setMetrics({
            adSpendAed: data.adSpendAed ?? adSpendAed,
            lindaLeads: data.lindaLeads,
            closedDeals: data.closedDeals ?? closedDeals,
            grossCommissionAed: data.grossCommissionAed ?? grossCommissionAed,
          });
        }
      })
      .catch(() => undefined);
  }, [adSpendAed, lindaLeads, closedDeals, grossCommissionAed]);

  const cplAed = metrics.lindaLeads > 0 ? Math.round(metrics.adSpendAed / metrics.lindaLeads) : 0;
  const roasMultiplier =
    metrics.adSpendAed > 0 ? (metrics.grossCommissionAed / metrics.adSpendAed).toFixed(1) : '0.0';

  const stats = [
    {
      label: 'WhatsApp Linda Leads',
      value: String(lindaLeads),
      icon: <Users className="w-4 h-4 text-red-500" />,
    },
    {
      label: 'Cost Per Lead (CPL)',
      value: `AED ${cplAed}`,
      icon: <Target className="w-4 h-4 text-slate-700" />,
    },
    {
      label: 'Closed Deals',
      value: String(closedDeals),
      icon: <TrendingUp className="w-4 h-4 text-emerald-600" />,
    },
    {
      label: 'Gross Commission / ROAS',
      value: `AED ${grossCommissionAed.toLocaleString()} (${roasMultiplier}x)`,
      icon: <Banknote className="w-4 h-4 text-emerald-700" />,
    },
  ];

  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      data-testid="social-roi-attribution-card"
    >
      {stats.map(stat => (
        <div key={stat.label} className="border border-slate-200 rounded-lg p-4 bg-slate-50">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>{stat.label}</span>
            {stat.icon}
          </div>
          <div className="text-lg font-bold text-slate-900 mt-2">{stat.value}</div>
        </div>
      ))}
    </div>
  );
};
