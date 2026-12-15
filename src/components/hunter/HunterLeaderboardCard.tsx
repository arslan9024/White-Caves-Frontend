import React, { useState } from 'react';
import { Trophy, Target, TrendingUp, Lock, CheckCircle2, ArrowUpRight } from 'lucide-react';

export interface HunterLeaderboardEntry {
  hunterId: string;
  name: string;
  rank: 'HUNTER_SCOUT' | 'SENIOR_HUNTER' | 'CERTIFIED_AGENT_PROMOTED' | 'ELITE_PARTNER_CAPTAIN';
  totalXP: number;
  monthlyGrossAED: number;
  annualGrossAED: number;
  hunterNetAED: number;
  customMonthlyGoalAED?: number;
}

const TIER_PATHS = [
  { rank: 'HUNTER_SCOUT', label: 'Scout', minXP: 0, minAED: 0, quota: '5/day' },
  { rank: 'SENIOR_HUNTER', label: 'Senior Hunter', minXP: 1500, minAED: 10000, quota: '20/day' },
  {
    rank: 'CERTIFIED_AGENT_PROMOTED',
    label: 'Certified Agent (CRM)',
    minXP: 5000,
    minAED: 30000,
    quota: '50/day',
  },
  {
    rank: 'ELITE_PARTNER_CAPTAIN',
    label: 'Elite Captain',
    minXP: 18000,
    minAED: 120000,
    quota: '100/day',
  },
] as const;

const MIN_MONTHLY_AED = 10000;
const ANNUAL_TARGET_AED = 120000;

interface HunterLeaderboardCardProps {
  currentHunter: HunterLeaderboardEntry;
  leaders?: HunterLeaderboardEntry[];
}

export const HunterLeaderboardCard: React.FC<HunterLeaderboardCardProps> = ({
  currentHunter,
  leaders = [],
}) => {
  const [customGoalAED, setCustomGoalAED] = useState<number>(
    currentHunter.customMonthlyGoalAED ?? MIN_MONTHLY_AED
  );

  const effectiveGoal = Math.max(MIN_MONTHLY_AED, customGoalAED);
  const monthlyPct = Math.min(
    100,
    Math.round((currentHunter.monthlyGrossAED / effectiveGoal) * 100)
  );
  const annualPct = Math.min(
    100,
    Math.round((currentHunter.annualGrossAED / ANNUAL_TARGET_AED) * 100)
  );

  const nextTier = TIER_PATHS.find(
    t => currentHunter.totalXP < t.minXP || currentHunter.annualGrossAED < t.minAED
  );

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <Trophy className="w-6 h-6 text-red-500" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Hunter XP Leaderboard & Promotion Paths
            </h2>
            <p className="text-xs text-slate-500">
              70% Hunter Split • 10K AED/mo floor (stronger hunters can set higher goals)
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-900 text-white">
          {currentHunter.totalXP.toLocaleString()} XP
        </span>
      </div>

      {/* Custom Goal & Progress Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="flex items-center gap-1 font-medium">
              <Target className="w-3.5 h-3.5 text-red-500" /> Monthly Target
            </span>
            <span>{monthlyPct}%</span>
          </div>
          <div className="text-base font-bold text-slate-900">
            {currentHunter.monthlyGrossAED.toLocaleString()} / {effectiveGoal.toLocaleString()} AED
          </div>
          <progress
            value={monthlyPct}
            max={100}
            className="w-full h-2 rounded-full accent-red-500"
          />
          <div className="pt-1 flex items-center gap-2">
            <label className="text-[11px] text-slate-500">Set Higher Goal:</label>
            <input
              type="number"
              min={MIN_MONTHLY_AED}
              step={5000}
              value={customGoalAED}
              onChange={e => setCustomGoalAED(Number(e.target.value) || MIN_MONTHLY_AED)}
              className="w-24 px-2 py-0.5 text-xs border border-slate-300 rounded"
            />
          </div>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="flex items-center gap-1 font-medium">
              <TrendingUp className="w-3.5 h-3.5 text-red-500" /> Annual 120K Pace
            </span>
            <span>{annualPct}%</span>
          </div>
          <div className="text-base font-bold text-slate-900">
            {currentHunter.annualGrossAED.toLocaleString()} / 120,000 AED
          </div>
          <progress
            value={annualPct}
            max={100}
            className="w-full h-2 rounded-full accent-slate-900"
          />
        </div>

        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
          <span className="text-xs font-medium text-slate-600">70% Net Commission Earned</span>
          <div className="text-xl font-bold text-slate-900">
            {currentHunter.hunterNetAED.toLocaleString()} AED
          </div>
          {nextTier && (
            <p className="text-[11px] text-slate-500 pt-1">
              Next: <strong className="text-slate-800">{nextTier.label}</strong> (
              {Math.max(0, nextTier.minXP - currentHunter.totalXP).toLocaleString()} XP left)
            </p>
          )}
        </div>
      </div>

      {/* Promotion Paths / Tiers */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Promotion Tiers & Subdomain Unlocks
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {TIER_PATHS.map(tier => {
            const unlocked =
              currentHunter.totalXP >= tier.minXP && currentHunter.annualGrossAED >= tier.minAED;
            return (
              <div
                key={tier.rank}
                className={`p-3 rounded-lg border text-xs space-y-1 ${
                  unlocked
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between font-semibold">
                  <span>{tier.label}</span>
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-red-400" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </div>
                <div className="opacity-80">
                  {tier.minXP.toLocaleString()} XP • {tier.minAED.toLocaleString()} AED
                </div>
                <div className="opacity-70">Quota: {tier.quota}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Hunters */}
      {leaders.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Active Leaderboard
          </h3>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
            {leaders.map((leader, idx) => (
              <div
                key={leader.hunterId}
                className="flex items-center justify-between px-4 py-2.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-400 w-4">#{idx + 1}</span>
                  <span className="font-medium text-slate-900">{leader.name}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {leader.rank}
                  </span>
                </div>
                <div className="flex items-center gap-4 font-medium text-slate-700">
                  <span>{leader.totalXP.toLocaleString()} XP</span>
                  <span className="inline-flex items-center gap-0.5 text-slate-900">
                    {leader.hunterNetAED.toLocaleString()} AED
                    <ArrowUpRight className="w-3 h-3 text-red-500" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default HunterLeaderboardCard;
