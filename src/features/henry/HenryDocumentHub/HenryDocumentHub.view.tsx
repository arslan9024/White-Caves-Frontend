/**
 * Henry Document Hub — View Layer (Mary Allen Wilkes Architecture)
 * Orchestrator View Component composing Sidebar, Editor, Compliance & Archive
 */

import React from 'react';
import type { HenryDocumentHubProps } from './HenryDocumentHub.types';
import { DOCUMENT_TEMPLATES } from './HenryDocumentHub.data';
import { useHenryDocumentHubLogic } from './HenryDocumentHub.logic';
import { DocumentEditor } from './HenryDocumentHub.editor';
import { CompliancePanel, ArchivePanel, HenryEmptyState } from './HenryDocumentHub.fallback';
import './HenryDocumentHub.css';

export const HenryDocumentHubView: React.FC<HenryDocumentHubProps> = () => {
  const {
    activeTemplate,
    formData,
    complianceReport,
    records,
    activePanel,
    isLoading,
    isSaving,
    isChecking,
    isExtracting,
    selectedDepartmentTag,
    selectedOwnerEmail,
    error,
    successMessage,
    setActivePanel,
    setSelectedDepartmentTag,
    setSelectedOwnerEmail,
    loadRecords,
    handleTemplateSelect,
    handleFieldChange,
    handleCheckCompliance,
    handleSaveRecord,
    handleExtractFields,
    handleOcrDocumentScan,
    handleDeleteRecord,
    handleMarkSigned,
    staffXP,
    gatesCleared,
    commissionSplitPct,
  } = useHenryDocumentHubLogic();

  return (
    <div className="henry-document-hub hdh-hub-container">
      {/* ── Left: Template List ── */}
      <aside className="hdh-sidebar">
        <div className="hdh-sidebar-header">📄 HENRY — DOCUMENT HUB</div>
        {DOCUMENT_TEMPLATES.map(t => (
          <button
            key={t.key}
            onClick={() => handleTemplateSelect(t)}
            className={`hdh-sidebar-btn${activeTemplate?.key === t.key ? ' hdh-sidebar-btn--active' : ''}`}
          >
            <span className="hdh-sidebar-icon">{t.icon}</span>
            {t.label}
          </button>
        ))}
        <hr className="hdh-sidebar-hr" />
        <button
          onClick={() => setActivePanel('archive')}
          className={`hdh-archive-btn${activePanel === 'archive' && !activeTemplate ? ' hdh-archive-btn--active' : ''}`}
        >
          📁 Archive ({records.length})
        </button>
      </aside>

      {/* ── Main Content ── */}
      <main className="hdh-main-content">
        {/* Header */}
        {activeTemplate && (
          <div className="hdh-header">
            <h2 className="hdh-header-title">
              {activeTemplate.icon} {activeTemplate.label}
            </h2>
            <p className="hdh-header-desc">{activeTemplate.description}</p>

            {/* Tab bar */}
            <div className="hdh-tab-bar">
              {(['editor', 'compliance'] as const).map(panel => (
                <button
                  key={panel}
                  onClick={() => setActivePanel(panel)}
                  className={`hdh-tab-btn${activePanel === panel ? ' hdh-tab-btn--active' : ''}`}
                >
                  {panel === 'editor' ? '✏️ Editor' : '⚖️ Compliance'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Alert messages */}
        <div data-testid="henry-merit-xp-hud" className="hdh-merit-hud">
          <span>
            🏆 AEG-037 Merit Leaderboard Ledger: {staffXP} XP ({gatesCleared} Statutory Gates
            Cleared)
          </span>
          <span>⚡ Dynamic Commission Split: {commissionSplitPct}% (AEG-038)</span>
        </div>

        {error && <div className="hdh-error-alert">❌ {error}</div>}
        {successMessage && <div className="hdh-success-alert">✅ {successMessage}</div>}

        {/* Editor Panel */}
        {activeTemplate && activePanel === 'editor' && (
          <DocumentEditor
            template={activeTemplate}
            formData={formData}
            onFieldChange={handleFieldChange}
            onCheckCompliance={handleCheckCompliance}
            onSaveRecord={handleSaveRecord}
            onExtractFields={handleExtractFields}
            onOcrDocumentScan={handleOcrDocumentScan}
            selectedDepartmentTag={selectedDepartmentTag}
            onDepartmentTagChange={setSelectedDepartmentTag}
            selectedOwnerEmail={selectedOwnerEmail}
            onOwnerEmailChange={setSelectedOwnerEmail}
            isChecking={isChecking}
            isSaving={isSaving}
            isExtracting={isExtracting}
          />
        )}

        {/* Compliance Panel */}
        {activePanel === 'compliance' && complianceReport && (
          <CompliancePanel report={complianceReport} />
        )}
        {activePanel === 'compliance' && !complianceReport && activeTemplate && (
          <div className="hdh-compliance-placeholder">
            Fill in the document fields then click &quot;Check Compliance&quot; to run RERA/DLD
            validation.
          </div>
        )}

        {/* Archive Panel */}
        {activePanel === 'archive' && (
          <ArchivePanel
            records={records}
            isLoading={isLoading}
            onDelete={handleDeleteRecord}
            onRefresh={loadRecords}
            onMarkSigned={handleMarkSigned}
          />
        )}

        {/* No template selected */}
        {!activeTemplate && activePanel === 'editor' && <HenryEmptyState />}
      </main>
    </div>
  );
};

export default HenryDocumentHubView;
