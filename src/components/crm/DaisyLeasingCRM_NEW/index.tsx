import React from 'react';
import {
  Home,
  FileText,
  Users,
  Wrench,
  RefreshCw,
  BarChart2,
  GitBranch,
  CreditCard,
  AlertCircle,
  TrendingUp,
  ArrowUp,
  Building2,
} from 'lucide-react';
import { useLeasingData } from './hooks/useLeasingData';
import LeasesTab from './tabs/LeasesTab';
import InquiriesTab from './tabs/InquiriesTab';
import MaintenanceTab from './tabs/MaintenanceTab';
import RenewalsTab from './tabs/RenewalsTab';
import AssistantLifecycleTab from '../shared/AssistantLifecycleTab';
import PipelineTab from './tabs/PipelineTab';
import PDCPaymentsTab from './tabs/PDCPaymentsTab';
import AnalyticsTab from './tabs/AnalyticsTab';
import MdDailyLeasingCockpit from '../MdDailyLeasingCockpit';
import { NinaVoiceControls } from '../NinaWhatsAppBotCRM/NinaVoiceControls';
import {
  LeadSyncAndRenewalBar,
  type AgentFilter,
  type Dh2StageFilter,
} from '../LeadSyncAndRenewalBar';
import '../AssistantDashboard.css';
import './DaisyLeasingCRM.css';

type TabId =
  | 'cockpit'
  | 'leases'
  | 'pipeline'
  | 'inquiries'
  | 'pdc'
  | 'maintenance'
  | 'renewals'
  | 'analytics'
  | 'lifecycle';

const TABS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: 'cockpit', label: 'MD Cockpit', icon: <Building2 size={14} /> },
  { id: 'leases', label: 'Leases', icon: <FileText size={14} /> },
  { id: 'pipeline', label: 'Pipeline', icon: <GitBranch size={14} /> },
  { id: 'inquiries', label: 'Inquiries', icon: <Users size={14} /> },
  { id: 'pdc', label: 'PDC', icon: <CreditCard size={14} /> },
  { id: 'maintenance', label: 'Maintenance', icon: <Wrench size={14} /> },
  { id: 'renewals', label: 'Renewals', icon: <RefreshCw size={14} /> },
  { id: 'analytics', label: 'Analytics', icon: <BarChart2 size={14} /> },
  { id: 'lifecycle', label: 'Lifecycle', icon: <RefreshCw size={14} /> },
];

const DaisyLeasingCRM = () => {
  const [selectedAgent, setSelectedAgent] = React.useState<AgentFilter>('ALL');
  const [selectedDh2Stage, setSelectedDh2Stage] = React.useState<Dh2StageFilter>('ALL');
  const [isSyncing, setIsSyncing] = React.useState(false);

  const handleTriggerPeopleSync = React.useCallback(async () => {
    setIsSyncing(true);
    try {
      await fetch('/api/leads/sync/google-contacts', { method: 'POST' });
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const {
    activeTab,
    setActiveTab,
    leases,
    searchQuery,
    setSearchQuery,
    filteredLeases,
    inquiries,
    maintenance,
    pdcCheques,
    renewals,
    getOccupancyRate,
    updateMaintenanceStatus,
    updatePDCStatus,
    getPnLSummary,
  } = useLeasingData();

  const pnl = getPnLSummary();
  const bouncedPDC = pdcCheques.filter(c => c.status === 'bounced').length;
  const expiringSoon = leases.filter(l => l.daysRemaining < 60).length;

  return (
    <div className="assistant-dashboard daisy">
      <div className="assistant-header">
        <div className="assistant-avatar bg-gradient-to-br from-teal-500 to-emerald-500">
          <Home size={28} />
        </div>
        <div className="assistant-info">
          <h2>AI Daisy Supervisor — Residential Leasing &amp; Tenant Desk</h2>
          <p>
            SUP-05-2-01-1 · AMGR-05-2-01 AI Amina → MGR-05-2 AI Layla → DIR-05 AI Clara · DAMAC
            Hills 2 leases, 12-stage deals, PDC tracking &amp; 90-day RERA renewals
          </p>
        </div>
        <div className="assistant-status online">
          <span className="status-dot"></span>
          Active
        </div>
      </div>

      <LeadSyncAndRenewalBar
        selectedAgent={selectedAgent}
        onSelectAgent={setSelectedAgent}
        selectedDh2Stage={selectedDh2Stage}
        onSelectDh2Stage={setSelectedDh2Stage}
        onTriggerPeopleSync={handleTriggerPeopleSync}
        isSyncing={isSyncing}
      />

      <NinaVoiceControls
        onDispatchTranscript={text => setSearchQuery(text)}
        dispatchLabel="Filter Leases"
      />

      <div className="quick-stats">
        <div className="stat-card">
          <div className="stat-icon bg-teal-500/20 text-teal-400">
            <FileText size={20} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{leases.filter(l => l.status === 'active').length}</span>
            <span className="stat-label">Active Leases</span>
          </div>
          <span className="stat-change positive">
            <ArrowUp size={14} /> {leases.length} total
          </span>
        </div>

        <div className="stat-card">
          <div className="stat-icon bg-emerald-500/20 text-emerald-400">
            <TrendingUp size={20} />
          </div>
          <div className="stat-content">
            <span className="stat-value">AED {pnl.totalMRR.toLocaleString()}</span>
            <span className="stat-label">Monthly Rent (MRR)</span>
          </div>
          <span className="stat-change positive">
            <ArrowUp size={14} /> {getOccupancyRate()}% occ.
          </span>
        </div>

        <div className="stat-card">
          <div className="stat-icon bg-amber-500/20 text-amber-400">
            <RefreshCw size={20} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{expiringSoon}</span>
            <span className="stat-label">Expiring &lt;60 Days</span>
          </div>
          <span className="stat-change warning">Action needed</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon bg-red-500/20 text-red-400">
            <AlertCircle size={20} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{bouncedPDC}</span>
            <span className="stat-label">Bounced PDC</span>
          </div>
          <span className={`stat-change ${bouncedPDC > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
            {bouncedPDC > 0 ? 'Follow up' : 'All clear'}
          </span>
        </div>
      </div>

      <div className="assistant-tabs">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn flex items-center gap-1.5 ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'cockpit' && <MdDailyLeasingCockpit />}

        {activeTab === 'leases' && (
          <LeasesTab
            leases={filteredLeases}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        )}

        {activeTab === 'pipeline' && <PipelineTab inquiries={inquiries} />}

        {activeTab === 'inquiries' && <InquiriesTab inquiries={inquiries} />}

        {activeTab === 'pdc' && (
          <PDCPaymentsTab pdcCheques={pdcCheques} onUpdateStatus={updatePDCStatus} />
        )}

        {activeTab === 'maintenance' && (
          <MaintenanceTab requests={maintenance} onUpdateStatus={updateMaintenanceStatus} />
        )}

        {activeTab === 'renewals' && <RenewalsTab renewals={renewals} />}

        {activeTab === 'analytics' && (
          <AnalyticsTab leases={leases} pdcCheques={pdcCheques} inquiries={inquiries} pnl={pnl} />
        )}

        {activeTab === 'lifecycle' && (
          <AssistantLifecycleTab assistantId="daisy" color="#14B8A6" assistantName="Daisy" />
        )}
      </div>
    </div>
  );
};

export default DaisyLeasingCRM;
