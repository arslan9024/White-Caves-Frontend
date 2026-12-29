/**
 * OfferLetterForm.tsx — Structured Floor 3 HR Offer Letter Configuration Form (AEG-042)
 */

import React, { useEffect, useState } from 'react';
import { Briefcase, Calendar, ShieldCheck, User } from 'lucide-react';
import { fetchHrOfferRoles, evaluateCandidateTrack } from './hrOffers.api';
import {
  HIRING_DEPARTMENT_OPTIONS,
  HIRING_DIVISION_OPTIONS,
  JOB_ROLE_OPTIONS,
} from './hrOffers.constants';
import type {
  HrRoleCatalogItem,
  JobOfferFormValues,
  RemunerationModel,
  TrackEvaluationResult,
} from './hrOffers.types';

interface OfferLetterFormProps {
  values: JobOfferFormValues;
  onChange: (next: JobOfferFormValues) => void;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
}

export const OfferLetterForm: React.FC<OfferLetterFormProps> = ({
  values,
  onChange,
  onSubmit,
  isSubmitting,
}) => {
  const [apiRoles, setApiRoles] = useState<HrRoleCatalogItem[]>([]);
  const [trackEval, setTrackEval] = useState<TrackEvaluationResult | null>(null);

  useEffect(() => {
    let active = true;
    const track = values.candidateTrack ?? 'EXPERIENCED';
    fetchHrOfferRoles(track)
      .then(roles => {
        if (active && roles.length > 0) setApiRoles(roles);
      })
      .catch(() => {
        if (active) setApiRoles([]);
      });
    return () => {
      active = false;
    };
  }, [values.candidateTrack]);

  const handleEvaluateTrack = async () => {
    const track = values.candidateTrack ?? 'EXPERIENCED';
    try {
      const result = await evaluateCandidateTrack({
        track,
        requiredDeals: values.requiredDealsInProbation ?? 1,
        dealsClosedInProbation: 0,
      });
      setTrackEval(result);
    } catch (err) {
      setTrackEval({ ok: false, status: err instanceof Error ? err.message : 'Evaluation failed' });
    }
  };

  const update = <K extends keyof JobOfferFormValues>(key: K, val: JobOfferFormValues[K]) => {
    onChange({ ...values, [key]: val });
  };

  const toggleSupport = (
    key: 'companySimProvided' | 'workPermitSponsored' | 'brokerCardSponsored'
  ) => {
    update('workSupport', { ...values.workSupport, [key]: !values.workSupport[key] });
  };

  const divisionOptions = HIRING_DIVISION_OPTIONS.filter(
    d => d.dept === values.hiringDepartmentCode
  );

  return (
    <form className="hr-offer-form" onSubmit={onSubmit}>
      <section className="hr-offer-card">
        <div className="hr-offer-title-row">
          <User size={18} />
          <h3>Candidate &amp; Visa Details</h3>
        </div>
        <div className="hr-offer-grid-2">
          <label className="hr-offer-field">
            <span>Applicant Full Name *</span>
            <input
              required
              className="hr-offer-input"
              value={values.applicantFullName}
              onChange={e => update('applicantFullName', e.target.value)}
              placeholder="e.g. Amina Al Mansoori"
            />
          </label>
          <label className="hr-offer-field">
            <span>Applicant Email *</span>
            <input
              required
              type="email"
              className="hr-offer-input"
              value={values.applicantEmail}
              onChange={e => update('applicantEmail', e.target.value)}
              placeholder="candidate@example.com"
            />
          </label>
          <label className="hr-offer-field">
            <span>Applicant Phone *</span>
            <input
              required
              className="hr-offer-input"
              value={values.applicantPhone}
              onChange={e => update('applicantPhone', e.target.value)}
              placeholder="+971 50 000 0000"
            />
          </label>
          <label className="hr-offer-field">
            <span>Current Visa Expiry (12m validity required)</span>
            <input
              type="date"
              className="hr-offer-input"
              value={values.applicantVisaExpiry}
              onChange={e => update('applicantVisaExpiry', e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="hr-offer-card">
        <div className="hr-offer-title-row">
          <Briefcase size={18} />
          <h3>Position &amp; Hiring Department (Recruited by Floor 3 HR)</h3>
        </div>
        <div className="hr-offer-grid-2">
          <label className="hr-offer-field">
            <span>Position Title *</span>
            <input
              required
              className="hr-offer-input"
              value={values.positionTitle}
              onChange={e => update('positionTitle', e.target.value)}
            />
          </label>
          <label className="hr-offer-field">
            <span>Job Role *</span>
            <select
              required
              className="hr-offer-input"
              value={values.jobRole}
              onChange={e => update('jobRole', e.target.value)}
            >
              {apiRoles.length > 0
                ? apiRoles.map(r => (
                    <option key={r.code} value={r.title}>
                      {r.title} ({r.allowedTracks.join(' / ')})
                    </option>
                  ))
                : JOB_ROLE_OPTIONS.map(r => (
                    <option key={r.title} value={r.title}>
                      {r.title} ({r.trackNote})
                    </option>
                  ))}
            </select>
          </label>
          <div className="hr-offer-field">
            <span>Track Gate Check</span>
            <button type="button" className="hr-offer-btn-secondary" onClick={handleEvaluateTrack}>
              Evaluate Track Gate
            </button>
            {trackEval && <small>{trackEval.status}</small>}
          </div>
          <label className="hr-offer-field">
            <span>Hiring Department</span>
            <select
              className="hr-offer-input"
              value={values.hiringDepartmentCode}
              onChange={e => {
                const nextDept = e.target.value;
                const firstDiv =
                  HIRING_DIVISION_OPTIONS.find(d => d.dept === nextDept)?.code ?? 'DIV-05-2';
                onChange({
                  ...values,
                  hiringDepartmentCode: nextDept,
                  hiringDivisionCode: firstDiv,
                });
              }}
            >
              {HIRING_DEPARTMENT_OPTIONS.map(d => (
                <option key={d.code} value={d.code}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
          <label className="hr-offer-field">
            <span>Hiring Division</span>
            <select
              className="hr-offer-input"
              value={values.hiringDivisionCode}
              onChange={e => update('hiringDivisionCode', e.target.value)}
            >
              {divisionOptions.map(d => (
                <option key={d.code} value={d.code}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>
          <label className="hr-offer-field">
            <span>Remuneration Model</span>
            <select
              className="hr-offer-input"
              value={values.remunerationModel}
              onChange={e => update('remunerationModel', e.target.value as RemunerationModel)}
            >
              <option value="COMMISSION_ONLY">Commission Only</option>
              <option value="BASIC_PLUS_COMMISSION">Basic Salary + Commission</option>
            </select>
          </label>
          <label className="hr-offer-field">
            <span>Proposed Joining Date *</span>
            <input
              required
              type="date"
              className="hr-offer-input"
              value={values.proposedJoiningDate}
              onChange={e => update('proposedJoiningDate', e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="hr-offer-card">
        <div className="hr-offer-title-row">
          <ShieldCheck size={18} />
          <h3>Work Support Package</h3>
        </div>
        <div className="hr-offer-toggles">
          <label className="hr-offer-checkbox">
            <input
              type="checkbox"
              checked={values.workSupport.companySimProvided}
              onChange={() => toggleSupport('companySimProvided')}
            />
            <span>Company SIM Card (DEPT-04 IT)</span>
          </label>
          <label className="hr-offer-checkbox">
            <input
              type="checkbox"
              checked={values.workSupport.workPermitSponsored}
              onChange={() => toggleSupport('workPermitSponsored')}
            />
            <span>MOHRE Work Permit (DIV-03-4)</span>
          </label>
          <label className="hr-offer-checkbox">
            <input
              type="checkbox"
              checked={values.workSupport.brokerCardSponsored}
              onChange={() => toggleSupport('brokerCardSponsored')}
            />
            <span>RERA Broker Card BRN (DIV-03-2 + DEPT-11)</span>
          </label>
        </div>
      </section>

      <section className="hr-offer-card">
        <div className="hr-offer-title-row">
          <Calendar size={18} />
          <h3>Probation, Sponsorship Review &amp; Leave</h3>
        </div>
        <div className="hr-offer-grid-3">
          <label className="hr-offer-field">
            <span>Candidate Track</span>
            <select
              className="hr-offer-input"
              value={values.candidateTrack ?? 'FRESHER'}
              onChange={e => update('candidateTrack', e.target.value as 'EXPERIENCED' | 'FRESHER')}
            >
              <option value="FRESHER">FRESHER (Mandatory Training Gate)</option>
              <option value="EXPERIENCED">EXPERIENCED (Deal-Closing Probation Gate)</option>
            </select>
          </label>
          <label className="hr-offer-field">
            <span>Probation Check-In (Months)</span>
            <input
              type="number"
              min={1}
              max={6}
              className="hr-offer-input"
              value={values.probationMonths}
              onChange={e => update('probationMonths', Number(e.target.value) || 6)}
            />
          </label>
          <label className="hr-offer-field">
            <span>Visa &amp; Medical Review (Months)</span>
            <input
              type="number"
              min={6}
              max={24}
              className="hr-offer-input"
              value={values.sponsorshipReviewMonths}
              onChange={e => update('sponsorshipReviewMonths', Number(e.target.value) || 12)}
            />
          </label>
          <label className="hr-offer-field">
            <span>Annual Leave (6m / 12m)</span>
            <input
              readOnly
              className="hr-offer-input"
              value={`${values.annualLeaveRule.daysAfter6Months}d / ${values.annualLeaveRule.daysAfter1Year}d`}
            />
          </label>
        </div>
      </section>

      <div className="hr-offer-submit-row">
        <button
          type="submit"
          className="hr-offer-btn hr-offer-btn--primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving Draft...' : 'Save Offer Draft'}
        </button>
      </div>
    </form>
  );
};
