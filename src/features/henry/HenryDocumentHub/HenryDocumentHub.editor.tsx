/**
 * Henry Document Hub — Document Editor Layer (Mary Allen Wilkes Architecture)
 * Document form fields, AI extraction trigger, and department assignment
 */

import React, { useState } from 'react';
import type {
  DocumentTemplate,
  HenryDepartmentTag,
  HenryOcrDocCategory,
} from './HenryDocumentHub.types';
import './HenryDocumentHub.css';

export interface DocumentEditorProps {
  template: DocumentTemplate;
  formData: Record<string, unknown>;
  onFieldChange: (name: string, value: unknown) => void;
  onCheckCompliance: () => void;
  onSaveRecord: () => void;
  onExtractFields: (text: string) => void;
  onOcrDocumentScan?: (docCategory: HenryOcrDocCategory, imageBase64?: string) => void;
  selectedDepartmentTag: HenryDepartmentTag;
  onDepartmentTagChange: (tag: HenryDepartmentTag) => void;
  selectedOwnerEmail: string;
  onOwnerEmailChange: (value: string) => void;
  isChecking: boolean;
  isSaving: boolean;
  isExtracting: boolean;
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({
  template,
  formData,
  onFieldChange,
  onCheckCompliance,
  onSaveRecord,
  onExtractFields,
  onOcrDocumentScan,
  selectedDepartmentTag,
  onDepartmentTagChange,
  selectedOwnerEmail,
  onOwnerEmailChange,
  isChecking,
  isSaving,
  isExtracting,
}) => {
  const [pasteText, setPasteText] = useState('');
  const [showPaste, setShowPaste] = useState(false);

  return (
    <div>
      {/* Statutory OCR & +500 XP Merit Gate Panel */}
      <div data-testid="henry-ocr-statutory-bar" className="hdh-ocr-bar">
        <div className="hdh-ocr-header">
          <span className="hdh-ocr-title">
            🛡️ End-to-End Statutory OCR Extraction (+500 XP Merit Ledger Gate)
          </span>
          <span className="hdh-ocr-subtitle">
            AEG-034 Web Worker OCR · AEG-037 +500 XP Statutory Reward
          </span>
        </div>
        <div className="hdh-ocr-actions">
          {(
            [
              { key: 'EMIRATES_ID', label: '🪪 Emirates ID OCR' },
              { key: 'PASSPORT', label: '🛂 Passport MRZ OCR' },
              { key: 'TITLE_DEED', label: '📜 DLD Title Deed OCR' },
              { key: 'EJARI', label: '🏛️ Ejari Certificate OCR' },
            ] as const
          ).map(btn => (
            <button
              key={btn.key}
              type="button"
              data-testid={`henry-ocr-btn-${btn.key}`}
              disabled={isExtracting}
              onClick={() => onOcrDocumentScan?.(btn.key)}
              className="hdh-ocr-btn"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* AI Extraction Panel */}
      <div className="hdh-ai-panel">
        <div className={`hdh-ai-header${showPaste ? ' hdh-ai-header--open' : ''}`}>
          <span className="hdh-ai-title">🤖 AI Field Extraction</span>
          <button onClick={() => setShowPaste(p => !p)} className="hdh-ai-toggle-btn">
            {showPaste ? '▲ Hide' : '▼ Paste document text to auto-fill fields'}
          </button>
        </div>
        {showPaste && (
          <div>
            <textarea
              value={pasteText}
              onChange={e => setPasteText(e.target.value)}
              rows={4}
              placeholder="Paste document text here to auto-extract fields using AI..."
              className="hdh-form-textarea"
            />
            <button
              onClick={() => {
                onExtractFields(pasteText);
                setShowPaste(false);
              }}
              disabled={!pasteText.trim() || isExtracting}
              className="hdh-ai-extract-btn"
            >
              {isExtracting ? '⏳ Extracting...' : '✨ Extract Fields'}
            </button>
          </div>
        )}
      </div>

      {/* Form Fields */}
      <div className="hdh-form-grid">
        {template.fields.map(field => (
          <div key={field.name}>
            <label className="hdh-field-label">
              {field.label}
              {field.required && <span className="hdh-required-star"> *</span>}
            </label>
            {field.type === 'textarea' ? (
              <textarea
                value={String(formData[field.name] ?? '')}
                onChange={e => onFieldChange(field.name, e.target.value)}
                placeholder={field.placeholder}
                rows={3}
                className="hdh-form-textarea"
              />
            ) : field.type === 'select' ? (
              <select
                value={String(formData[field.name] ?? '')}
                onChange={e => onFieldChange(field.name, e.target.value)}
                className="hdh-form-input"
              >
                <option value="">Select...</option>
                {field.options?.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : field.type === 'boolean' ? (
              <div className="hdh-checkbox-row">
                <input
                  type="checkbox"
                  id={field.name}
                  checked={Boolean(formData[field.name])}
                  onChange={e => onFieldChange(field.name, e.target.checked)}
                  className="hdh-checkbox-input"
                />
                <label htmlFor={field.name} className="hdh-checkbox-label">
                  Yes
                </label>
              </div>
            ) : (
              <input
                type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                value={String(formData[field.name] ?? '')}
                onChange={e =>
                  onFieldChange(
                    field.name,
                    field.type === 'number'
                      ? e.target.value === ''
                        ? ''
                        : isNaN(parseFloat(e.target.value))
                          ? ''
                          : parseFloat(e.target.value)
                      : e.target.value
                  )
                }
                placeholder={field.placeholder}
                className="hdh-form-input"
              />
            )}
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="hdh-meta-grid">
        <div>
          <label className="hdh-field-label">Department Tag</label>
          <select
            value={selectedDepartmentTag}
            onChange={e => onDepartmentTagChange(e.target.value as HenryDepartmentTag)}
            className="hdh-form-input"
          >
            <option value="sales">Sales</option>
            <option value="leasing">Leasing</option>
            <option value="finance">Finance</option>
            <option value="compliance">Compliance</option>
            <option value="legal">Legal</option>
            <option value="operations">Operations</option>
          </select>
        </div>
        <div>
          <label className="hdh-field-label">Owner User Email (optional)</label>
          <input
            type="email"
            value={selectedOwnerEmail}
            onChange={e => onOwnerEmailChange(e.target.value)}
            placeholder="owner@whitecaves.ae"
            className="hdh-form-input"
          />
        </div>
      </div>
      <div className="hdh-action-bar">
        <button onClick={onCheckCompliance} disabled={isChecking} className="hdh-btn-check">
          {isChecking ? '⏳ Checking...' : '⚖️ Check RERA/DLD Compliance'}
        </button>
        <button onClick={onSaveRecord} disabled={isSaving} className="hdh-btn-save">
          {isSaving ? '⏳ Saving...' : '📁 Save to Archive'}
        </button>
      </div>
    </div>
  );
};
