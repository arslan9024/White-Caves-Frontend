/**
 * PublicOfferAcceptancePage.tsx — Candidate Self-Service Offer Review & Acceptance (AEG-042)
 * Route: /offers/accept/:token (no CRM login required)
 */

import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, FileText, XCircle } from 'lucide-react';
import { PUBLIC_HR_OFFERS_API_BASE } from './hrOffers.constants';
import './hrOffers.css';

interface PublicOfferDto {
  offerCode: string;
  applicantFullName: string;
  companyName: string;
  positionTitle: string;
  jobRole: string;
  proposedJoiningDate: string;
  status: string;
  letterHtml: string;
}

export const PublicOfferAcceptancePage: React.FC = () => {
  const { token = '' } = useParams<{ token: string }>();
  const [offer, setOffer] = useState<PublicOfferDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError('Missing offer acceptance token.');
      setLoading(false);
      return;
    }

    fetch(`${PUBLIC_HR_OFFERS_API_BASE}/${encodeURIComponent(token)}`)
      .then(async res => {
        const body = (await res.json()) as {
          success?: boolean;
          data?: PublicOfferDto;
          error?: string;
        };
        if (!res.ok || !body.success || !body.data) {
          throw new Error(body.error || 'Offer link is invalid or expired.');
        }
        setOffer(body.data);
      })
      .catch(err => setError(err instanceof Error ? err.message : 'Unable to load offer.'))
      .finally(() => setLoading(false));
  }, [token]);

  const handleDecision = async (decision: 'ACCEPT' | 'DECLINE') => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${PUBLIC_HR_OFFERS_API_BASE}/${encodeURIComponent(token)}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision }),
      });
      const body = (await res.json()) as {
        success?: boolean;
        data?: { status: string; message: string };
        error?: string;
      };
      if (!res.ok || !body.success || !body.data) {
        throw new Error(body.error || 'Failed to submit response.');
      }
      setResultMsg(body.data.message);
      setOffer(prev => (prev ? { ...prev, status: body.data!.status } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit response.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="hr-offers-shell">
      <header className="hr-offers-header">
        <div className="hr-offer-title-row">
          <FileText size={22} />
          <div>
            <h2>{offer?.companyName || 'White Caves Real Estate LLC'} — Employment Offer</h2>
            <p>
              {offer
                ? `Ref: ${offer.offerCode} · ${offer.positionTitle} · Joining ${offer.proposedJoiningDate}`
                : 'Candidate Self-Service Offer Review'}
            </p>
          </div>
        </div>
      </header>

      {loading && <div className="hr-offer-empty">Loading your offer letter...</div>}
      {error && (
        <div className="hr-offer-alert hr-offer-alert--error" role="alert">
          {error}
        </div>
      )}
      {resultMsg && (
        <div className="hr-offer-alert hr-offer-alert--info" role="status">
          {resultMsg}
        </div>
      )}

      {offer && (
        <section className="hr-offer-card">
          <iframe
            title="Employment Offer Letter"
            sandbox=""
            srcDoc={offer.letterHtml}
            className="hr-offer-iframe"
          />
          {offer.status === 'SENT' && (
            <div className="hr-offer-submit-row hr-offer-actions-inline">
              <button
                type="button"
                className="hr-offer-btn hr-offer-btn--ghost"
                disabled={submitting}
                onClick={() => void handleDecision('DECLINE')}
              >
                <XCircle size={15} /> Decline Offer
              </button>
              <button
                type="button"
                className="hr-offer-btn hr-offer-btn--primary"
                disabled={submitting}
                onClick={() => void handleDecision('ACCEPT')}
              >
                <CheckCircle2 size={15} /> Accept Offer
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  );
};

export default PublicOfferAcceptancePage;
