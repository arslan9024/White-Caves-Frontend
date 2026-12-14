// src/components/whatsapp/Inbox3HotDealPanel.tsx (< 200 lines | AEG-042 & AEG-056)
import React from 'react';
import { FileCheck2, FileText, Send, ShieldCheck } from 'lucide-react';
import {
  computeDocumentChecklistProgress,
  formatOfferSummaryBadge,
  type ClassifiedKycDoc,
  type DealPartyRole,
  type ExtractedOfferTerms,
} from '../../features/whatsapp/hotDealUi.fp';
import type { LeadHeatTier } from '../../features/whatsapp/ninaStageUi.fp';

export interface Inbox3HotDealPanelProps {
  readonly heatTier: LeadHeatTier;
  readonly role: DealPartyRole;
  readonly extractedTerms: ExtractedOfferTerms;
  readonly documents: readonly ClassifiedKycDoc[];
  readonly dldDraftForm: string | null;
  readonly onRequestDocs: () => void;
  readonly onGenerateDldDraft: () => void;
}

export const Inbox3HotDealPanel: React.FC<Inbox3HotDealPanelProps> = ({
  heatTier,
  role,
  extractedTerms,
  documents,
  dldDraftForm,
  onRequestDocs,
  onGenerateDldDraft,
}) => {
  if (heatTier !== 'WARM' && heatTier !== 'HOT') {
    return null;
  }

  const progress = computeDocumentChecklistProgress(documents, role);
  const offerBadge = formatOfferSummaryBadge(extractedTerms);

  return (
    <div className="rounded-lg border border-red-200 bg-white p-3 text-xs shadow-sm dark:border-red-900/50 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
          <ShieldCheck className="h-4 w-4 text-red-500" />
          <span>Primary Master (+971 50 *** 0056) · {role}</span>
        </div>
        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {offerBadge}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <FileCheck2 className="h-3.5 w-3.5 text-emerald-600" />
          <span>
            KYC &amp; DLD Docs: {progress.completed}/{progress.total}
          </span>
          {progress.missingLabels.length > 0 && (
            <span className="text-amber-700 dark:text-amber-400">
              (Missing: {progress.missingLabels.join(', ')})
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRequestDocs}
            className="inline-flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
          >
            <Send className="h-3 w-3" />
            Request Required Docs
          </button>
          <button
            type="button"
            onClick={onGenerateDldDraft}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <FileText className="h-3 w-3" />
            {dldDraftForm ? `DLD Draft: ${dldDraftForm}` : 'Generate DLD Draft'}
          </button>
        </div>
      </div>
    </div>
  );
};
