/**
 * MobileDashboardPage.tsx — View Layer (4-Way Component Architecture)
 * Mobile-first CRM dashboard: greeting header, KPI row, recent activity feed, bottom nav.
 */

import React, { FC } from 'react';
import { Bell, Users, Eye, DollarSign, Wrench, AlertCircle } from 'lucide-react';
import { useMobileDashboardPageLogic } from './logic/MobileDashboardPage.logic';
import './styles/MobileDashboardPage.css';
import { MobileKpiTileRow } from '../MobileKpiTileRow';
import { ServiceWorkerRegistrationBanner } from '../../pwa/ServiceWorkerRegistrationBanner';
import { OfflineSyncStatusIndicator } from '../../pwa/OfflineSyncStatusIndicator';
import { PullToRefreshWrapper } from '../PullToRefreshWrapper';

const ICON_MAP: Record<string, React.ReactNode> = {
  Users: <Users size={18} />,
  Eye: <Eye size={18} />,
  DollarSign: <DollarSign size={18} />,
  Wrench: <Wrench size={18} />,
  AlertCircle: <AlertCircle size={18} />,
};

const now = new Date();
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const dateLabel = `${DAY_NAMES[now.getDay()]}, ${now.getDate()} ${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`;

function getGreeting(): string {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export const MobileDashboardPage: FC = () => {
  const { activities, agentName, handleRefresh } = useMobileDashboardPageLogic();

  return (
    <div className="mobile-dashboard-page" data-testid="mobile-dashboard-page">
      <ServiceWorkerRegistrationBanner />
      <header className="mobile-dashboard-header-bar">
        <div className="mobile-dashboard-header-top">
          <div>
            <h1 className="mobile-dashboard-greeting">
              {getGreeting()}, {agentName.split(' ')[0]} 👋
            </h1>
            <p className="mobile-dashboard-date">{dateLabel}</p>
          </div>
          <button type="button" className="mobile-dashboard-notif-badge" aria-label="Notifications">
            <Bell size={20} />
            <span className="mobile-dashboard-notif-dot" />
          </button>
        </div>
        <div className="mobile-dashboard-sync-row">
          <OfflineSyncStatusIndicator />
        </div>
      </header>

      <PullToRefreshWrapper onRefresh={handleRefresh}>
        <h2 className="mobile-dashboard-section-title">Live KPIs</h2>
        <MobileKpiTileRow />

        <h2 className="mobile-dashboard-section-title">Recent Activity</h2>
        <ul className="mobile-dashboard-activity-list">
          {activities.map(act => (
            <li key={act.id} className="mobile-dashboard-activity-item">
              <div className="mobile-dashboard-activity-icon">{ICON_MAP[act.icon]}</div>
              <div className="mobile-dashboard-activity-body">
                <p className="mobile-dashboard-activity-title">{act.title}</p>
                <p className="mobile-dashboard-activity-detail">{act.detail}</p>
              </div>
              <span className="mobile-dashboard-activity-time">{act.time}</span>
            </li>
          ))}
        </ul>
      </PullToRefreshWrapper>
    </div>
  );
};

export default MobileDashboardPage;
