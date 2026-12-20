/**
 * OfferLetterLivePreview.tsx — Branded Letterhead Preview + PDF Download & Copy Email (AEG-042)
 */

import React, { useState } from 'react';
import { Copy, Download, Eye, Check } from 'lucide-react';
import { getOfferPdfUrl } from './hrOffers.api';
import { COPY_FEEDBACK_RESET_MS } from './hrOffers.constants';

interface OfferLetterLivePreviewProps {
  html: string;
  text: string;
  selectedOfferId?: string;
  isLoading: boolean;
  onRefreshPreview: () => void;
}

export const OfferLetterLivePreview: React.FC<OfferLetterLivePreviewProps> = ({
  html,
  text,
  selectedOfferId,
  isLoading,
  onRefreshPreview,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), COPY_FEEDBACK_RESET_MS);
  };

  return (
    <section className="hr-offer-card hr-offer-preview-card">
      <div className="hr-offer-card-header">
        <div className="hr-offer-title-row">
          <Eye size={18} />
          <h3>White Caves Branded Letterhead Preview</h3>
        </div>
        <div className="hr-offer-actions-inline">
          <button
            type="button"
            className="hr-offer-btn hr-offer-btn--ghost"
            onClick={onRefreshPreview}
            disabled={isLoading}
          >
            {isLoading ? 'Rendering...' : 'Refresh Preview'}
          </button>
          <button
            type="button"
            className="hr-offer-btn hr-offer-btn--ghost"
            onClick={() => void handleCopyEmail()}
            disabled={!text}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy Email'}
          </button>
          {selectedOfferId && (
            <a
              className="hr-offer-btn hr-offer-btn--primary"
              href={getOfferPdfUrl(selectedOfferId)}
              target="_blank"
              rel="noreferrer"
            >
              <Download size={14} /> Download PDF
            </a>
          )}
        </div>
      </div>

      {html ? (
        <iframe
          title="White Caves Offer Letter Preview"
          sandbox=""
          srcDoc={html}
          className="hr-offer-iframe"
        />
      ) : (
        <div className="hr-offer-empty">
          Click <strong>Refresh Preview</strong> to render the branded White Caves Real Estate LLC
          offer letter.
        </div>
      )}
    </section>
  );
};
