// src/pages/serverStatus/TuiCampaignsView.tsx
import React from 'react';
import { MessageSquare, Play, Radio, RefreshCw } from 'lucide-react';
import type { AegisHealthSnapshot } from './serverStatus.fp';
import { TuiWhatsAppFleetCard } from './TuiWhatsAppFleetCard';
import { PrimaryMasterAccountCard } from './PrimaryMasterAccountCard';
import { WhatsAppVaultControls } from './WhatsAppVaultControls';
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

    if (activeSubView === 'whatsapp-fleet') {
      return (
        <div className="space-y-4">
          <PrimaryMasterAccountCard />
          <TuiWhatsAppFleetCard
            snapshot={snapshot}
            isConfidential={isConfidential}
            executing={executing}
            onExecuteCommand={onExecuteCommand}
            hideMaster
          />
          <WhatsAppVaultControls />
        </div>
      );
    }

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
        <TuiNinaFleetTelemetryCard
          snapshot={snapshot}
          executing={executing}
          onExecuteCommand={onExecuteCommand}
        />
        <TuiLeadFunnelCard parts={parts} queueCount={dh2Queued} />
        <TuiWhatsAppFleetCard
          snapshot={snapshot}
          isConfidential={isConfidential}
          executing={executing}
          onExecuteCommand={onExecuteCommand}
        />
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
