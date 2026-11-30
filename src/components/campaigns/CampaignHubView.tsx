/**
 * CampaignHubView.tsx
 * 3-tab CampaignHub UI with per-tab CSV/Sheet import modal, lead status updates,
 * Google Sheets sync, and multi-tab Excel workbook download.
 */

import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Megaphone, RefreshCw, Upload, X } from 'lucide-react';
import {
  CAMPAIGN_LEAD_STATUSES,
  CAMPAIGN_TABS,
  type CampaignLeadStatus,
} from './CampaignHubData.data';
import { parseCsvToLeads, useCampaignHub } from './CampaignHubLogic.logic';
import { CAMPAIGN_HUB_STYLES, STATUS_BADGE_CLASSES } from './CampaignHubStyle.style';

export const CampaignHubView: React.FC = () => {
  const {
    activeStream,
    setActiveStream,
    leads,
    loading,
    busyAction,
    error,
    bannerMessage,
    fetchLeads,
    importLeads,
    updateLeadStatus,
    syncToGoogleSheets,
    downloadWorkbook,
  } = useCampaignHub('EMAIL_CAMPAIGN');

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [csvText, setCsvText] = useState('');

  const activeTab = useMemo(
    () => CAMPAIGN_TABS.find(t => t.id === activeStream) ?? CAMPAIGN_TABS[0],
    [activeStream]
  );

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseCsvToLeads(csvText);
    if (parsed.length === 0) return;
    const ok = await importLeads(activeStream, parsed);
    if (ok) {
      setCsvText('');
      setIsImportOpen(false);
    }
  };

  return (
    <div className={CAMPAIGN_HUB_STYLES.container}>
      <div className={CAMPAIGN_HUB_STYLES.headerCard}>
        <div>
          <h1 className={CAMPAIGN_HUB_STYLES.title}>
            <Megaphone className="w-6 h-6 text-[#EF4444]" />
            Campaign Hub
          </h1>
          <p className={CAMPAIGN_HUB_STYLES.subtitle}>{activeTab.description}</p>
        </div>

        <div className={CAMPAIGN_HUB_STYLES.actionsRow}>
          <button
            type="button"
            onClick={() => void fetchLeads(activeStream)}
            disabled={loading}
            className={CAMPAIGN_HUB_STYLES.outlineBtn}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setIsImportOpen(true)}
            className={CAMPAIGN_HUB_STYLES.outlineBtn}
          >
            <Upload className="w-4 h-4 text-[#EF4444]" />
            Import CSV / Sheet
          </button>
          <button
            type="button"
            onClick={() => void syncToGoogleSheets()}
            disabled={busyAction !== null}
            className={CAMPAIGN_HUB_STYLES.secondaryBtn}
          >
            <FileSpreadsheet className="w-4 h-4" />
            {busyAction === 'sync' ? 'Syncing...' : 'Sync to Google Sheets'}
          </button>
          <button
            type="button"
            onClick={() => void downloadWorkbook()}
            disabled={busyAction !== null}
            className={CAMPAIGN_HUB_STYLES.primaryBtn}
          >
            <Download className="w-4 h-4" />
            {busyAction === 'export' ? 'Exporting...' : 'Download Multi-Tab Excel'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#EF4444] font-medium">
          {error}
        </div>
      )}
      {bannerMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 font-medium">
          {bannerMessage}
        </div>
      )}

      <div className={CAMPAIGN_HUB_STYLES.tabsBar} role="tablist" aria-label="Campaign Streams">
        {CAMPAIGN_TABS.map(tab => {
          const isActive = tab.id === activeStream;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveStream(tab.id)}
              className={isActive ? CAMPAIGN_HUB_STYLES.tabActive : CAMPAIGN_HUB_STYLES.tabInactive}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className={CAMPAIGN_HUB_STYLES.tableCard}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead className={CAMPAIGN_HUB_STYLES.tableHeader}>
              <tr>
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Loading {activeTab.label} leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No leads in {activeTab.label} yet. Use Import CSV / Sheet to add rows.
                  </td>
                </tr>
              ) : (
                leads.map(lead => (
                  <tr key={lead.id} className={CAMPAIGN_HUB_STYLES.tableRow}>
                    <td className="px-4 py-3 font-semibold text-[#0F172A]">{lead.name}</td>
                    <td className="px-4 py-3 text-slate-600">{lead.email || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{lead.phone || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{lead.company || '—'}</td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Status for ${lead.name}`}
                        value={lead.status}
                        onChange={e =>
                          void updateLeadStatus(lead.id, e.target.value as CampaignLeadStatus)
                        }
                        className={`${CAMPAIGN_HUB_STYLES.statusSelect} ${STATUS_BADGE_CLASSES[lead.status]}`}
                      >
                        {CAMPAIGN_LEAD_STATUSES.map(status => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-slate-500 max-w-xs truncate">
                      {lead.notes || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isImportOpen && (
        <div className={CAMPAIGN_HUB_STYLES.modalBackdrop} role="dialog" aria-modal="true">
          <form onSubmit={handleImportSubmit} className={CAMPAIGN_HUB_STYLES.modalPanel}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0F172A]">Import into {activeTab.label}</h2>
              <button
                type="button"
                onClick={() => setIsImportOpen(false)}
                className="text-slate-400 hover:text-[#0F172A]"
                aria-label="Close import modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Paste CSV or Google Sheet rows (`name,email,phone,company,notes`).
            </p>
            <textarea
              rows={7}
              value={csvText}
              onChange={e => setCsvText(e.target.value)}
              placeholder={
                'name,email,phone,company,notes\nJane Doe,jane@example.com,+971500000000,Acme,Interested'
              }
              className="w-full rounded-lg border border-slate-300 p-3 text-xs font-mono text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EF4444]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsImportOpen(false)}
                className={CAMPAIGN_HUB_STYLES.outlineBtn}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyAction === 'import' || !csvText.trim()}
                className={CAMPAIGN_HUB_STYLES.primaryBtn}
              >
                {busyAction === 'import' ? 'Importing...' : 'Import Leads'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
