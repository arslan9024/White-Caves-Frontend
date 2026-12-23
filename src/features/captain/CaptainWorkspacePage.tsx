import React, { useEffect, useState, useCallback } from 'react';
import { fetchCaptainDashboard } from './captain.api';
import type { CaptainDashboardResponse } from './captain.types';
import { CAPTAIN_LABELS } from './captain.constants';
import { CaptainHeaderKpis } from './CaptainHeaderKpis';
import { CaptainFiveKeyUnlockCard } from './CaptainFiveKeyUnlockCard';
import { CaptainTasksQueue } from './CaptainTasksQueue';
import { CaptainProfileCard } from './CaptainProfileCard';
import { HunterLeaderboardCard } from '../../components/hunter/HunterLeaderboardCard';
import { DubaiAreaSelect } from '../../components/common/DubaiAreaSelect';
import { CAPTAIN_TABS } from '../../components/hunter/captainPortal.constants';
import { CaptainInventoryTab } from '../../components/hunter/CaptainInventoryTab';
import { CaptainLeadsTab } from '../../components/hunter/CaptainLeadsTab';
import { CaptainLookupTab } from '../../components/hunter/CaptainLookupTab';
import { useCaptainPortal } from '../../components/hunter/useCaptainPortal';

export const CaptainWorkspacePage: React.FC = () => {
  const [data, setData] = useState<CaptainDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAreaId, setSelectedAreaId] = useState<string>('');
  const {
    activeTab,
    setActiveTab,
    form,
    updateFormField,
    isSearching,
    lookupError,
    ownerResult,
    lookupOwner,
    claimOwnerAsLead,
    leads,
    updateLeadStatus,
    rentInventory,
    saleInventory,
  } = useCaptainPortal();

  const loadDashboard = useCallback(async () => {
    try {
      setError(null);
      const res = await fetchCaptainDashboard();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : CAPTAIN_LABELS.loadError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <div className="p-6 text-sm text-slate-600">{CAPTAIN_LABELS.loading}</div>;
  }

  if (error || !data) {
    return <div className="p-6 text-sm text-red-600">{error ?? CAPTAIN_LABELS.loadError}</div>;
  }

  const { captain, progress, kpis, tasks } = data;
  const filteredTasks = selectedAreaId
    ? tasks.filter(t => (t as { dubaiAreaId?: string }).dubaiAreaId === selectedAreaId)
    : tasks;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Area Focus
        </span>
        <DubaiAreaSelect
          value={selectedAreaId}
          onChange={setSelectedAreaId}
          className="w-full sm:w-72"
        />
      </div>

      <CaptainHeaderKpis captain={captain} progress={progress} kpis={kpis} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CaptainFiveKeyUnlockCard
          activeLeadId={filteredTasks[0]?.id}
          onWarmLeadConverted={() => void loadDashboard()}
        />
        <CaptainTasksQueue tasks={filteredTasks} />
      </div>

      <CaptainProfileCard captain={captain} onUpdated={setData} />

      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Captain Work &amp; Inventory</h2>
            <p className="text-xs text-slate-500">
              Landlord &amp; Seller Lead Intake • My Leads • Leasing &amp; Sales Inventory
            </p>
          </div>
          <nav className="flex flex-wrap gap-2">
            {CAPTAIN_TABS.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {activeTab === 'lookup' && (
          <CaptainLookupTab
            form={form}
            isSearching={isSearching}
            lookupError={lookupError}
            ownerResult={ownerResult}
            onFieldChange={updateFormField}
            onSearch={() => void lookupOwner()}
            onClaimLead={() => void claimOwnerAsLead()}
          />
        )}

        {activeTab === 'leads' && (
          <CaptainLeadsTab leads={leads} onUpdateStatus={updateLeadStatus} />
        )}

        {activeTab === 'rent-inventory' && (
          <CaptainInventoryTab title="Available for Rent" items={rentInventory} />
        )}

        {activeTab === 'sale-inventory' && (
          <CaptainInventoryTab title="Available for Sale" items={saleInventory} />
        )}
      </section>

      <HunterLeaderboardCard
        currentHunter={{
          hunterId: captain.id,
          name: captain.name,
          rank:
            captain.role === 'SQUAD_CAPTAIN' ? 'ELITE_PARTNER_CAPTAIN' : 'CERTIFIED_AGENT_PROMOTED',
          totalXP: (kpis.annualUnlocks ?? 0) * 500 + kpis.annualWarmLeads * 100,
          monthlyGrossAED: progress.monthlyCommissionAed,
          annualGrossAED: progress.monthlyCommissionAed * 12,
          hunterNetAED: Math.round(progress.monthlyCommissionAed * progress.currentSplit),
          customMonthlyGoalAED: progress.monthlyTargetAed,
        }}
      />
    </div>
  );
};
