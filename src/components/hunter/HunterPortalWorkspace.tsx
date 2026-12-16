import React from 'react';
import { HunterFourKeyUnlockCard } from './HunterFourKeyUnlockCard';
import { HunterLeaderboardCard } from './HunterLeaderboardCard';
import { HunterSquadLeaderboardCard } from './HunterSquadLeaderboardCard';

export const HunterPortalWorkspace: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 p-6 space-y-6 max-w-6xl mx-auto">
      <header className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            White Caves — Hunter &amp; Squad Portal
          </h1>
          <p className="text-sm text-slate-500">
            AEG-047 Proof-of-Field • 70/30 Split • Dual-Supervisor Reporting (Leasing DH2 / Sales)
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-500 text-white">
          ROLE_HUNTER_TEAM_LEADER
        </span>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <HunterFourKeyUnlockCard />
        <HunterLeaderboardCard
          currentHunter={{
            hunterId: 'hunter-grant-ward',
            name: 'Grant Ward (grant.ward@whitecaves.com)',
            rank: 'HUNTER_SCOUT',
            totalXP: 0,
            monthlyGrossAED: 0,
            annualGrossAED: 0,
            hunterNetAED: 0,
          }}
        />
      </div>

      <HunterSquadLeaderboardCard
        leaderName="Grant Ward"
        rank="SQUAD_LEADER_PROBATION"
        totalXP={0}
        squadMultiplier={1.0}
        activeMembers={[]}
        personalNetAED={0}
        leaderOverrideAED={0}
        monthlyGrossAED={0}
        annualGrossAED={0}
      />
    </div>
  );
};

export default HunterPortalWorkspace;
