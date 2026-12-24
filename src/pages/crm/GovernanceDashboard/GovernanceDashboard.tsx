import React from 'react';
import { useGovernanceDashboardLogic } from './GovernanceDashboard.logic';
import './GovernanceDashboard.css';

export const GovernanceDashboard: React.FC = () => {
  const { statuses } = useGovernanceDashboardLogic();

  return (
    <div className="governance-dashboard">
      <h1 className="governance-dashboard__title">Governance & Credentials Pipeline</h1>
      <div className="governance-dashboard__grid">
        {statuses.map(license => (
          <div
            key={license.name}
            className={`governance-dashboard__card governance-dashboard__card--${license.status}`}
          >
            <h3 className="governance-dashboard__card-title">
              {license.name} License
              <span
                className={`governance-dashboard__status-badge governance-dashboard__status-badge--${license.status}`}
              >
                {license.status.replace('_', ' ')}
              </span>
            </h3>
            <div className="governance-dashboard__detail-row">
              <span>ID Number:</span>
              <strong>{license.idNumber}</strong>
            </div>
            <div className="governance-dashboard__detail-row">
              <span>Expiry Date:</span>
              <strong>{license.expiryDate}</strong>
            </div>
            <div className="governance-dashboard__detail-row">
              <span>Days Remaining:</span>
              <strong>{license.daysRemaining} days</strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GovernanceDashboard;
