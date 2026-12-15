import React from 'react';
import { Users, Award, ShieldCheck, TrendingUp, Lock, CheckCircle2 } from 'lucide-react';

export interface SquadMemberSummary {
  id: string;
  name: string;
  verifiedUnlocks: number;
  closedDeals: number;
  stageSharePct: number; // 5% to 50% performance-based share
}

export interface HunterSquadLeaderboardProps {
  leaderName: string;
  rank: string;
  totalXP: number;
  squadMultiplier: number;
  activeMembers: SquadMemberSummary[];
  personalNetAED: number;
  leaderOverrideAED: number;
  monthlyGrossAED: number;
  annualGrossAED: number;
}

const SQUAD_PROMOTION_TIERS = [
  { rank: 'SQUAD_LEADER_PROBATION', label: 'Squad Probation', members: 3, aed: 10000, xp: 2000 },
  { rank: 'SENIOR_SQUAD_LEADER', label: 'Senior Squad Leader', members: 5, aed: 40000, xp: 6500 },
  { rank: 'SUPERVISOR_PROMOTED', label: 'Supervisor (CRM)', members: 7, aed: 80000, xp: 12000 },
  {
    rank: 'ASSISTANT_MANAGER_120K_CAPTAIN',
    label: 'AM 120K Captain',
    members: 9,
    aed: 120000,
    xp: 22000,
  },
] as const;

export const HunterSquadLeaderboardCard: React.FC<HunterSquadLeaderboardProps> = ({
  leaderName,
  rank,
  totalXP,
  squadMultiplier,
  activeMembers,
  personalNetAED,
  leaderOverrideAED,
  monthlyGrossAED,
  annualGrossAED,
}) => {
  const meetsMin = activeMembers.length >= 3;
  const monthlyPct = Math.min(100, Math.round((monthlyGrossAED / 10000) * 100));
  const annualPct = Math.min(100, Math.round((annualGrossAED / 120000) * 100));

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <Users className="w-6 h-6 text-red-500" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {leaderName} — Squad Leaderboard ({activeMembers.length}/9 Seats)
            </h2>
            <p className="text-xs text-slate-500">
              House 30% fixed • Recruits 5%–50% stage XP • Leader 5%–20% override
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
            {squadMultiplier}x Multiplier
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-900 text-white">
            {totalXP.toLocaleString()} XP
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
          <div className="flex justify-between text-xs text-slate-600">
            <span>Monthly 10K Floor</span>
            <span>{monthlyPct}%</span>
          </div>
          <progress value={monthlyPct} max={100} className="w-full h-2 accent-red-500" />
          <div className="text-xs font-semibold text-slate-900">
            {monthlyGrossAED.toLocaleString()} / 10,000 AED
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
          <div className="flex justify-between text-xs text-slate-600">
            <span className="flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-red-500" /> Annual 120K
            </span>
            <span>{annualPct}%</span>
          </div>
          <progress value={annualPct} max={100} className="w-full h-2 accent-slate-900" />
          <div className="text-xs font-semibold text-slate-900">
            {annualGrossAED.toLocaleString()} / 120,000 AED
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
          <span className="text-xs text-slate-600">Personal + Squad Override</span>
          <div className="text-base font-bold text-slate-900">
            {(personalNetAED + leaderOverrideAED).toLocaleString()} AED
          </div>
          <div className="text-[11px] text-slate-500">
            70% Personal: {personalNetAED.toLocaleString()} • Override:{' '}
            {leaderOverrideAED.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {SQUAD_PROMOTION_TIERS.map(tier => {
          const unlocked =
            activeMembers.length >= tier.members &&
            annualGrossAED >= tier.aed &&
            totalXP >= tier.xp;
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
                {tier.members} members • {tier.xp.toLocaleString()} XP
              </div>
            </div>
          );
        })}
      </div>

      {!meetsMin && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Minimum 3 active trained members required to avoid -250 XP monthly penalty.</span>
        </div>
      )}

      {activeMembers.length > 0 && (
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {activeMembers.map(m => (
            <div key={m.id} className="flex items-center justify-between px-4 py-2 text-xs">
              <span className="font-medium text-slate-900">{m.name}</span>
              <div className="flex items-center gap-4 text-slate-600">
                <span>{m.verifiedUnlocks} unlocks</span>
                <span>{m.closedDeals} deals</span>
                <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                  <Award className="w-3.5 h-3.5 text-red-500" />
                  {m.stageSharePct}% share
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HunterSquadLeaderboardCard;
