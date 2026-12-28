// src/pages/serverStatus/TuiCampaignsView.tsx
import React, { useState } from 'react';
import { Play, RefreshCw } from 'lucide-react';
import { UnifiedControlPanel } from '../../components/ui/UnifiedControlPanel';
import type { AegisHealthSnapshot } from './serverStatus.fp';
import { WhatsAppFleetPage } from '../../features/whatsapp/WhatsAppFleetPage';
import { TuiLindaCampaignsPanel } from './TuiLindaCampaignsPanel';
import { TuiLiveCampaignMonitor } from './TuiLiveCampaignMonitor';
import { TuiCampaignResultsCard } from './TuiCampaignResultsCard';
import { TuiNinaFleetTelemetryCard } from './TuiNinaFleetTelemetryCard';
import { TuiLeadFunnelCard } from './TuiLeadFunnelCard';
import { useDh2Campaigns } from './useDh2Campaigns';

interface TuiCampaignsViewProps {
  snapshot: AegisHealthSnapshot | null;
  isConfidential: boolean;
  executing: boolean;
  activeSubView?: string;
  onExecuteCommand: (command: string) => void;
}

export const TuiCampaignsView: React.FC<TuiCampaignsViewProps> = React.memo(
  ({ snapshot, isConfidential, executing, activeSubView = 'tui-campaigns', onExecuteCommand }) => {
    const lindaStatus = snapshot?.linda?.status ?? 'UNKNOWN';
    const dh2Queued = snapshot?.dh2?.campaignQueueCount ?? 0;
    const { parts, diagnose, refreshDiagnose } = useDh2Campaigns();
    const [activePartFilter, setActivePartFilter] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState<string>('');

    if (activeSubView === 'campaign-results') {
      return <TuiCampaignResultsCard diagnose={diagnose} />;
    }

    if (activeSubView === 'live-campaign-monitor') {
      return (
        <TuiLiveCampaignMonitor parts={parts} diagnose={diagnose} onRefresh={refreshDiagnose} />
      );
    }

    if (activeSubView === 'linda-campaigns') {
      return (
        <TuiLindaCampaignsPanel
          snapshot={snapshot}
          isConfidential={isConfidential}
          executing={executing}
          onExecuteCommand={onExecuteCommand}
        />
      );
    }

    return (
      <div className="space-y-4">
        <UnifiedControlPanel
          title={`DH2 Campaign Control Plane · Yamina (Seat 1420) · Linda: ${lindaStatus}`}
          searchQuery={searchQuery}
          searchPlaceholder="Filter DH2 parts or clusters..."
          onSearchChange={setSearchQuery}
          filterGroups={[
            {
              id: 'dh2-part-filter',
              ariaLabel: 'DH2 Campaign Part',
              activeId: activePartFilter,
              onChange: setActivePartFilter,
              options: [
                { id: 'all', label: 'All Parts', count: parts.length },
                { id: '1', label: 'Part 1' },
                { id: '2', label: 'Part 2' },
                { id: '6', label: 'Part 6' },
                { id: '7', label: 'Part 7' },
              ],
            },
          ]}
          actions={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void refreshDiagnose()}
                disabled={executing}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
              <button
                type="button"
                onClick={() => onExecuteCommand('dh2 part1 launch')}
                disabled={executing}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                Launch Part 1
              </button>
            </div>
          }
          testId="dh2-unified-control-panel"
        />
        <TuiNinaFleetTelemetryCard
          snapshot={snapshot}
          executing={executing}
          onExecuteCommand={onExecuteCommand}
        />
        <TuiLeadFunnelCard parts={parts} queueCount={dh2Queued} />
        <WhatsAppFleetPage />
        <TuiLindaCampaignsPanel
          snapshot={snapshot}
          isConfidential={isConfidential}
          executing={executing}
          onExecuteCommand={onExecuteCommand}
        />
      </div>
    );
  }
);
