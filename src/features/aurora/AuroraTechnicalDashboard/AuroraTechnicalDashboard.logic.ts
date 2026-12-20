/**
 * Aurora Technical Dashboard — Logic Layer (Mary Allen Wilkes Architecture)
 * State hook managing active tabs, refresh timer intervals, and health polling
 * Strictly < 350 lines
 */

import { useState, useEffect } from 'react';
import { authFetch } from '../../../utils/authFetch';
import { createLogger } from '../../../utils/logger';
import {
  AURORA_DEFAULT_REFRESH_INTERVAL_MS,
  AURORA_HEALTH_ENDPOINT,
} from './AuroraTechnicalDashboard.constants';
import type { AuroraTab } from './AuroraTechnicalDashboard.types';

const log = createLogger('AuroraTechnicalDashboard');

export function useAuroraTechnicalDashboardLogic() {
  const [activeTab, setActiveTab] = useState<AuroraTab>('health');
  const [refreshInterval, setRefreshInterval] = useState(AURORA_DEFAULT_REFRESH_INTERVAL_MS);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await authFetch(AURORA_HEALTH_ENDPOINT);
        const data = await response.json();
        void data;
      } catch (err: unknown) {
        log.warn('Aurora health metrics poll failed (non-critical fallback):', err);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, refreshInterval);
    return () => clearInterval(interval);
  }, [refreshInterval]);

  return {
    activeTab,
    setActiveTab,
    refreshInterval,
    setRefreshInterval,
  };
}
