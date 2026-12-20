/**
 * Henry Document Hub — Fallback & Sub-panels Layer (Mary Allen Wilkes Architecture)
 * Fallback empty states, Compliance results viewer, and Archive records table
 */

import React, { useState } from 'react';
import type { ComplianceReport, HenryRecord } from './HenryDocumentHub.types';
import { severityIconMap } from './HenryDocumentHub.styles';
import './HenryDocumentHub.css';

export const HenryEmptyState: React.FC = () => (
  <div className="hdh-empty-state">
    <div className="hdh-empty-icon">📄</div>
    <div className="hdh-empty-title">Select a document template from the left panel</div>
    <div className="hdh-empty-subtitle">
      Henry generates RERA/DLD-compliant documents for Dubai real estate transactions
    </div>
  </div>
);

export const CompliancePanel: React.FC<{ report: ComplianceReport }> = ({ report }) => (
  <div>
    <div className="hdh-stats-row">
      {[
        { label: 'Passed', value: report.passedCount, modifier: 'passed' },
        { label: 'Errors', value: report.errorCount, modifier: 'errors' },
        { label: 'Warnings', value: report.warningCount, modifier: 'warnings' },
        { label: 'Total', value: report.totalRules, modifier: 'total' },
      ].map(stat => (
        <div key={stat.label} className="hdh-stat-card">
          <div className={`hdh-stat-value hdh-stat-value--${stat.modifier}`}>{stat.value}</div>
          <div className="hdh-stat-label">{stat.label}</div>
        </div>
      ))}
    </div>

    <div
      className={`hdh-compliance-banner ${
        report.isCompliant ? 'hdh-compliance-banner--pass' : 'hdh-compliance-banner--fail'
      }`}
    >
      {report.isCompliant
        ? '✅ Document is compliant — no blocking errors found'
        : `❌ ${report.errorCount} compliance error(s) must be fixed before this document can be finalised`}
    </div>

    <div className="hdh-compliance-list">
      {report.results
        .filter(r => !r.passed)
        .map(result => (
          <div
            key={result.ruleId}
            className={`hdh-compliance-item hdh-compliance-item--${result.severity}`}
          >
            <div className="hdh-compliance-item-row">
              <div>
                <span className="hdh-compliance-icon">{severityIconMap[result.severity]}</span>
                <strong className="hdh-compliance-title">{result.title}</strong>
                {result.uaeLawReference && (
                  <span className="hdh-compliance-law">({result.uaeLawReference})</span>
                )}
              </div>
              <span className="hdh-compliance-rule-id">{result.ruleId}</span>
            </div>
            <p className="hdh-compliance-msg">{result.message}</p>
          </div>
        ))}
      {report.results
        .filter(r => r.passed)
        .map(result => (
          <div key={result.ruleId} className="hdh-compliance-passed">
            <span className="hdh-compliance-icon">✅</span>
            <strong className="hdh-compliance-passed-title">{result.title}</strong>
          </div>
        ))}
    </div>
  </div>
);

export const ArchivePanel: React.FC<{
  records: HenryRecord[];
  isLoading: boolean;
  onDelete: (id: string) => void;
  onRefresh: () => void;
  onMarkSigned: (id: string) => void;
}> = ({ records, isLoading, onDelete, onRefresh, onMarkSigned }) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  return (
    <div>
      <div className="hdh-archive-header">
        <h3 className="hdh-archive-title">📁 Document Archive ({records.length})</h3>
        <button onClick={onRefresh} className="hdh-archive-refresh">
          🔄 Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="hdh-archive-loading">Loading records...</div>
      ) : records.length === 0 ? (
        <div className="hdh-archive-empty">
          No archived documents yet. Generate and save a document to start the archive.
        </div>
      ) : (
        <div className="hdh-table-wrap">
          <table className="hdh-table">
            <thead>
              <tr className="hdh-table-head-row">
                {[
                  'Template',
                  'File Name',
                  'Department',
                  'Owner',
                  'Unit',
                  'Community',
                  'Tenant',
                  'Status',
                  'Signed At',
                  'Created',
                  '',
                ].map(h => (
                  <th key={h} className="hdh-table-th">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map(r => {
                const status = r.status ?? (r.isDraft ? 'draft' : 'signed');
                return (
                  <tr key={r.id} className="hdh-table-row">
                    <td className="hdh-td-template">{r.templateLabel}</td>
                    <td className="hdh-td-file">{r.fileName}</td>
                    <td className="hdh-td-muted">{r.departmentTag ?? '—'}</td>
                    <td className="hdh-td-muted">{r.ownerUserEmail ?? '—'}</td>
                    <td className="hdh-td-muted">{r.unit ?? '—'}</td>
                    <td className="hdh-td-muted">{r.community ?? '—'}</td>
                    <td className="hdh-td-muted">{r.tenantName ?? '—'}</td>
                    <td className="hdh-td-cell">
                      <span
                        className={`hdh-status-pill ${
                          status === 'signed' ? 'hdh-status-pill--signed' : 'hdh-status-pill--draft'
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="hdh-td-date">
                      {r.signedAt ? new Date(r.signedAt).toLocaleString() : '—'}
                    </td>
                    <td className="hdh-td-date">{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td className="hdh-td-cell">
                      {r.status !== 'signed' && (
                        <button
                          onClick={() => onMarkSigned(r.id)}
                          className="hdh-mark-signed-btn"
                          title="Mark signed"
                        >
                          ✅
                        </button>
                      )}
                      {confirmDeleteId === r.id ? (
                        <span className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              onDelete(r.id);
                            }}
                            className="rounded bg-red-600 px-1.5 py-0.5 text-xs text-white hover:bg-red-700"
                            title="Confirm delete"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded border border-slate-600 px-1.5 py-0.5 text-xs text-slate-300 hover:bg-slate-800"
                            title="Cancel delete"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(r.id)}
                          className="cursor-pointer border-0 bg-transparent p-0.5 text-base text-red-500"
                          title="Delete record"
                        >
                          🗑
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
