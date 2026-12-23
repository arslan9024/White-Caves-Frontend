/**
 * @file src/pages/secondary-sales-agent/OffPlanSalesPanel.tsx
 * @description Claire Sinclair (SUP-OP-06 · Floor 6) Off-Plan Primary Sales panel.
 */
import React, { useEffect, useState } from 'react';
import { Building2, RefreshCw } from 'lucide-react';
import { secondarySalesService } from './secondarySales.service';

export interface OffPlanDealItem {
  readonly id: string;
  readonly projectName?: string;
  readonly unitNumber?: string;
  readonly stage?: string;
}

export const OffPlanSalesPanel: React.FC = () => {
  const [deals, setDeals] = useState<readonly OffPlanDealItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadDeals = async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await secondarySalesService.listOffPlanDeals();
      setDeals(rows as OffPlanDealItem[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load off-plan deals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDeals();
  }, []);

  const handleAdvance = async (dealId: string) => {
    try {
      const updated = (await secondarySalesService.transitionOffPlanDeal(
        dealId,
        'OQOOD_REGISTERED'
      )) as OffPlanDealItem | undefined;
      if (updated) {
        setDeals(prev => prev.map(d => (d.id === dealId ? updated : d)));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to transition off-plan deal');
    }
  };

  return (
    <section className="ssp-panel" data-testid="off-plan-sales-panel">
      <header className="ssp-panel-header">
        <div className="ssp-panel-title">
          <Building2 size={18} aria-hidden="true" />
          <h2>Claire Sinclair · SUP-OP-06 · Floor 6 — Off-Plan Primary Sales</h2>
        </div>
        <button
          type="button"
          className="ssp-btn ssp-btn--secondary"
          onClick={() => void loadDeals()}
          disabled={loading}
        >
          <RefreshCw size={14} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </header>

      {error && (
        <p className="ssp-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="ssp-muted">Loading off-plan deals...</p>
      ) : deals.length === 0 ? (
        <p className="ssp-muted">No off-plan primary deals queued for SUP-OP-06.</p>
      ) : (
        <ul className="ssp-offplan-list">
          {deals.map(deal => (
            <li key={deal.id} className="ssp-offplan-item" data-testid={`offplan-deal-${deal.id}`}>
              <div>
                <strong>{deal.projectName ?? deal.id}</strong>
                {deal.unitNumber ? ` · Unit ${deal.unitNumber}` : ''}
                <span className="ssp-badge">{deal.stage ?? 'BOOKED'}</span>
              </div>
              <button
                type="button"
                className="ssp-btn ssp-btn--primary"
                onClick={() => void handleAdvance(deal.id)}
              >
                Register Oqood
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default OffPlanSalesPanel;
