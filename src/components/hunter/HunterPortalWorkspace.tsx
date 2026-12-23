import React from 'react';
import { CAPTAIN_TABS } from './captainPortal.constants';
import { CaptainInventoryTab } from './CaptainInventoryTab';
import { CaptainLeadsTab } from './CaptainLeadsTab';
import { CaptainLookupTab } from './CaptainLookupTab';
import { useCaptainPortal } from './useCaptainPortal';

export const HunterPortalWorkspace: React.FC = () => {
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

  return (
    <div className="min-h-screen bg-slate-50 p-6 space-y-6 max-w-6xl mx-auto">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            White Caves — Captain Portal (Mr. Jerry)
          </h1>
          <p className="text-sm text-slate-500">
            Landlord &amp; Seller Lead Intake • Leasing &amp; Sales Inventory
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-500 text-white self-start sm:self-auto">
          CAPTAIN • DH2 &amp; SALES
        </span>
      </header>

      <nav className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {CAPTAIN_TABS.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-red-500 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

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

      {activeTab === 'leads' && <CaptainLeadsTab leads={leads} onUpdateStatus={updateLeadStatus} />}

      {activeTab === 'rent-inventory' && (
        <CaptainInventoryTab title="Available for Rent" items={rentInventory} />
      )}

      {activeTab === 'sale-inventory' && (
        <CaptainInventoryTab title="Available for Sale" items={saleInventory} />
      )}
    </div>
  );
};

export default HunterPortalWorkspace;
