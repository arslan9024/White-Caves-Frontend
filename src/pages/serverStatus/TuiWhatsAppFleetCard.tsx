// src/pages/serverStatus/TuiWhatsAppFleetCard.tsx
import React, { useCallback, useState } from 'react';
import { RefreshCw, Smartphone, PlugZap, Plus } from 'lucide-react';
import { TuiWhatsAppAccountItem } from './TuiWhatsAppAccountItem';
import { TuiWhatsAppPairingModal } from './TuiWhatsAppPairingModal';
import { TuiWhatsAppSimModal } from './TuiWhatsAppSimModal';
import { TuiFleetReconcileCard } from './TuiFleetReconcileCard';
import { TuiFleetRecoveryTimeline } from './TuiFleetRecoveryTimeline';
import { TuiHunterForm } from './TuiHunterForm';
import { useFleetTelemetrySocket } from './useFleetTelemetrySocket';
import { useWhatsAppFleet } from './useWhatsAppFleet';
import { DEFAULT_HUNTER_ROLE, FLEET_FILTERS } from './whatsappFleet.constants';
import type { AegisHealthSnapshot } from './serverStatus.fp';
import type { WhatsAppFleetAccount } from './tuiCampaigns.fp';

interface TuiWhatsAppFleetCardProps {
  snapshot: AegisHealthSnapshot | null;
  isConfidential: boolean;
  executing: boolean;
  onExecuteCommand: (command: string) => void;
  hideMaster?: boolean;
}

export const TuiWhatsAppFleetCard: React.FC<TuiWhatsAppFleetCardProps> = React.memo(
  ({ snapshot, isConfidential, executing, onExecuteCommand, hideMaster = false }) => {
    const {
      allAccounts,
      filteredAccounts,
      filter,
      setFilter,
      loading,
      reconnectingId,
      reconnectingAll,
      lastChecked,
      errorMsg,
      refreshFleet,
      handleReconnectOne,
      handleReconnectAll,
      saveHunter,
      deleteHunter,
    } = useWhatsAppFleet();

    const {
      snapshot: liveFleetSnapshot,
      recoveryEvents,
      bootProgressBySim,
      actionBusySim,
      feedbackMsg,
      resetCooldown,
      verifyVault,
    } = useFleetTelemetrySocket();

    const activeBootStages = Object.values(bootProgressBySim ?? {}).filter(
      b =>
        b.stage === 'CLEANING_LOCKS' || b.stage === 'RESTORING_VAULT' || b.stage === 'RECONNECTING'
    );

    const [pairingAccount, setPairingAccount] = useState<WhatsAppFleetAccount | null>(null);
    const [simModalOpen, setSimModalOpen] = useState(false);
    const [simModalAccount, setSimModalAccount] = useState<WhatsAppFleetAccount | null>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formLabel, setFormLabel] = useState('');
    const [formPhone, setFormPhone] = useState('');
    const [formRole, setFormRole] = useState(DEFAULT_HUNTER_ROLE);

    const handleSaveHunter = useCallback(
      (e: React.FormEvent) => {
        e.preventDefault();
        if (!saveHunter({ editingId, label: formLabel, phone: formPhone, role: formRole })) return;
        setShowAddForm(false);
        setEditingId(null);
        setFormLabel('');
        setFormPhone('');
        setFormRole(DEFAULT_HUNTER_ROLE);
      },
      [saveHunter, editingId, formLabel, formPhone, formRole]
    );

    const onlineCount = allAccounts.filter(a => a.status === 'ONLINE').length;
    const totalCount = allAccounts.length || snapshot?.linda?.totalSims || 0;
    const hasOffline = allAccounts.some(a => a.status !== 'ONLINE');
    const serverCanReconnectAll = (
      liveFleetSnapshot as { availableActions?: { canReconnectAll?: boolean } } | null
    )?.availableActions?.canReconnectAll;
    const canReconnectAll = serverCanReconnectAll ?? hasOffline;
    const serverReviewGuardReason =
      (
        liveFleetSnapshot as {
          availableActions?: { reviewGuardReason?: string | null };
          reviewGuardReason?: string | null;
        } | null
      )?.availableActions?.reviewGuardReason ??
      (liveFleetSnapshot as { reviewGuardReason?: string | null } | null)?.reviewGuardReason;
    const curfewActive = Boolean(liveFleetSnapshot?.sims?.some(s => s.curfewActive));

    return (
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-4 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold">
            <Smartphone className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
            <span>WHATSAPP FLEET LIVE STATUS</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                curfewActive
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {curfewActive ? 'CURFEW ACTIVE (09:30–19:30 GST)' : 'WINDOW OPEN (09:30–19:30 GST)'}
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400">
              {onlineCount}/{totalCount} ONLINE
            </span>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Checked: {lastChecked}
            </span>
            <button
              type="button"
              onClick={() => {
                setSimModalAccount(null);
                setSimModalOpen(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-emerald-500"
            >
              <Plus className="w-3 h-3 text-emerald-500" />
              <span>+ Add SIM Number</span>
            </button>
            {serverReviewGuardReason && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400">
                {serverReviewGuardReason}
              </span>
            )}
            {canReconnectAll && (
              <button
                type="button"
                disabled={reconnectingAll || loading}
                onClick={() => void handleReconnectAll()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-[#E31E24]/40 bg-[#E31E24]/10 text-[#E31E24] hover:bg-[#E31E24]/20 disabled:opacity-45"
              >
                <PlugZap className={`w-3 h-3 ${reconnectingAll ? 'animate-pulse' : ''}`} />
                <span>{reconnectingAll ? 'Reconnecting...' : 'Reconnect Offline SIMs'}</span>
              </button>
            )}
            <button
              type="button"
              disabled={loading || executing}
              onClick={() => {
                void refreshFleet();
                if (isConfidential) onExecuteCommand('linda status');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-[#E31E24] disabled:opacity-45"
            >
              <RefreshCw className={`w-3 h-3 text-emerald-500 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {FLEET_FILTERS.map(f => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                filter === f
                  ? 'border-[#E31E24] bg-[#E31E24]/10 text-[#E31E24]'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {showAddForm && (
          <TuiHunterForm
            editingId={editingId}
            formLabel={formLabel}
            formPhone={formPhone}
            formRole={formRole}
            onLabelChange={setFormLabel}
            onPhoneChange={setFormPhone}
            onRoleChange={setFormRole}
            onSubmit={handleSaveHunter}
            onCancel={() => setShowAddForm(false)}
          />
        )}

        {activeBootStages.length > 0 && (
          <div data-testid="fleet-boot-progress-badges" className="flex flex-wrap gap-1.5 mb-2">
            {activeBootStages.map(b => (
              <span
                key={b.simId}
                className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-mono text-amber-400"
              >
                {b.maskedSimId ?? b.simId}: {b.stage}
              </span>
            ))}
          </div>
        )}

        {errorMsg && (
          <div className="text-[11px] font-mono text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {Array.from(
            new Map(
              filteredAccounts
                .filter(acc => !hideMaster || acc.role !== 'master')
                .map(acc => [acc.phone?.replace(/\D/g, '') || acc.id, acc])
            ).values()
          ).map(acc => (
            <TuiWhatsAppAccountItem
              key={acc.id}
              acc={acc}
              isReconnecting={reconnectingId === acc.id}
              reconnectingAll={reconnectingAll}
              onReconnect={item => void handleReconnectOne(item)}
              onPair={item => setPairingAccount(item)}
              onEdit={item => {
                setSimModalAccount(item);
                setSimModalOpen(true);
              }}
              onDelete={deleteHunter}
            />
          ))}
        </div>

        <TuiFleetRecoveryTimeline
          sims={liveFleetSnapshot?.sims ?? []}
          recoveryEvents={recoveryEvents}
          actionBusySim={actionBusySim}
          feedbackMsg={feedbackMsg}
          onResetCooldown={simId => void resetCooldown(simId)}
          onVerifyVault={simId => void verifyVault(simId)}
        />

        <TuiFleetReconcileCard />

        <TuiWhatsAppPairingModal
          account={pairingAccount}
          onClose={() => {
            setPairingAccount(null);
            void refreshFleet();
          }}
          onPaired={() => void refreshFleet()}
        />

        <TuiWhatsAppSimModal
          isOpen={simModalOpen}
          editingAccount={simModalAccount}
          onClose={() => setSimModalOpen(false)}
          onSaved={() => refreshFleet()}
          onPairNow={acc => setPairingAccount(acc)}
        />
      </section>
    );
  }
);
