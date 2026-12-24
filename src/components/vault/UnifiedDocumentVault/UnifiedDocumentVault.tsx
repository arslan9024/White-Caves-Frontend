import React, { useState, useMemo } from 'react';
import { FileText, Download, Search, ShieldCheck } from 'lucide-react';
import {
  DOCUMENT_CATEGORY_LABELS,
  DOCUMENT_STATUS_BADGES,
  DOCUMENT_VAULT_COPY,
} from './documentVault.constants';
import { INITIAL_VAULT_DOCUMENTS } from './documentVault.data';
import { filterVaultDocuments } from './documentVault.fp';
import type { DocumentCategory, VaultDocument } from './documentVault.types';

export interface UnifiedDocumentVaultProps {
  documents?: readonly VaultDocument[];
  onSelectDocument?: (doc: VaultDocument) => void;
}

const CATEGORIES = Object.keys(DOCUMENT_CATEGORY_LABELS) as Array<DocumentCategory | 'all'>;

export const UnifiedDocumentVault: React.FC<UnifiedDocumentVaultProps> = ({
  documents = INITIAL_VAULT_DOCUMENTS,
  onSelectDocument,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDocs = useMemo(
    () => filterVaultDocuments(documents, selectedCategory, searchQuery),
    [documents, selectedCategory, searchQuery]
  );

  return (
    <section
      data-testid="unified-document-vault"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-red-500" />
            {DOCUMENT_VAULT_COPY.title}
          </h2>
          <p className="text-xs text-slate-500">{DOCUMENT_VAULT_COPY.subtitle}</p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={DOCUMENT_VAULT_COPY.searchPlaceholder}
            data-testid="vault-search-input"
            className="w-full rounded-lg border border-slate-200 py-1.5 pl-9 pr-3 text-sm text-slate-900 focus:border-slate-400 focus:outline-none"
          />
        </div>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        {CATEGORIES.map(cat => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              data-testid={`vault-cat-${cat}`}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {DOCUMENT_CATEGORY_LABELS[cat]}
            </button>
          );
        })}
      </div>

      {filteredDocs.length === 0 ? (
        <p data-testid="vault-empty-state" className="py-6 text-center text-sm text-slate-500">
          {DOCUMENT_VAULT_COPY.emptyMessage}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredDocs.map(doc => {
            const badge = DOCUMENT_STATUS_BADGES[doc.status];
            return (
              <article
                key={doc.id}
                data-testid={`vault-doc-${doc.id}`}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0 text-slate-600" />
                      <h3 className="text-sm font-semibold text-slate-900">{doc.title}</h3>
                    </div>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-xs font-medium ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{doc.propertyName}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {doc.referenceCode} • {doc.fileType} • {doc.sizeLabel} • {doc.uploadedAt}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDocument?.(doc)}
                  data-testid={`vault-download-${doc.id}`}
                  className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  {DOCUMENT_VAULT_COPY.downloadLabel}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default UnifiedDocumentVault;
