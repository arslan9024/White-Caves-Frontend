/**
 * View.tsx — AICC-Sanctum Executive Visual Command Center (MD Only)
 * 8-Tier Authority Chain: Arslan Malik (MD) -> 1 COO Zoe -> 12 Locked Directors -> 108 Managers
 * -> 1,296 Assistant Managers -> 11,664 Supervisors (Diana, Daisy, Mary, Linda, Henry)
 */
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, Search, X } from 'lucide-react';
import { useAiccSanctumLogic } from './Logic.logic';
import { styles } from './Style.style';
import { filterClassifiedData } from '../../../routing/routeTier.fp';
import { buildSanctumMetrics } from './sanctumMetrics.data';
import { SanctumDepartmentSidebar } from './SanctumDepartmentSidebar';
import { SanctumAddManagerForm } from './SanctumAddManagerForm';
import { DaisyLeasingHierarchyPanel } from './DaisyLeasingHierarchyPanel';
import { ManagerFractalSubtreePanel } from './ManagerFractalSubtreePanel';
import { OperationalSupervisorsChainPanel } from './OperationalSupervisorsChainPanel';
import { SanctumDelegationPanel } from './SanctumDelegationPanel';
import { LifecycleGovernancePanel } from './lifecycle/LifecycleGovernancePanel';
import { SanctumManagerCard } from './SanctumManagerCard';
import { SupervisorTelemetryCards } from './SupervisorTelemetryCards';
import { SupervisorSquadDetailModal } from './SupervisorSquadDetailModal';
import { ZoeCooProfileCard } from './ZoeCooProfileCard';
import { DirectorResponsibilitiesPanel } from './DirectorResponsibilitiesPanel';
import { resolveSanctumMemberProfile } from './sanctumMemberDetail.fp';
import { SanctumMemberDetailDrawer } from './SanctumMemberDetailDrawer';
import type { OperationalAiSupervisorChain } from './formulas/aiAssistantSupervisorHierarchy.formula';
import { sanctumApiService } from './sanctumApi.oop';
import { SANCTUM_FALLBACK_TELEMETRY } from './sanctumSelectors.fp';
import type { SanctumTelemetryPayload } from './sanctumTelemetry.types';
import { SovereignCouncilBar } from './SovereignCouncilBar';
import { MeshTopologyMatrix } from './MeshTopologyMatrix';
import { OpsTelemetryDock } from './OpsTelemetryDock';

export const AiccSanctumView: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    executiveCoo,
    departments,
    selectedDeptCode,
    setSelectedDeptCode,
    selectedDepartment,
    filteredManagers,
    searchQuery,
    setSearchQuery,
    liveDelegations,
    standbyRoster,
    draggedAgentId,
    setDraggedAgentId,
    governanceNotice,
    swapManagerSlots,
    swapManagersById,
    transferManagerToDepartment,
    createManager,
    demoteToStandby,
  } = useAiccSanctumLogic();
  const [selectedSquadChain, setSelectedSquadChain] = useState<OperationalAiSupervisorChain | null>(
    null
  );
  const [showAdd, setShowAdd] = useState(false);
  const [telemetry, setTelemetry] = useState<SanctumTelemetryPayload>(SANCTUM_FALLBACK_TELEMETRY);
  const [telemetrySource, setTelemetrySource] = useState<'LIVE' | 'FALLBACK'>('FALLBACK');
  const [selectedFractalMgr, setSelectedFractalMgr] = useState<{
    deptSlot: number;
    managerSlot: number;
    code: string;
    name: string;
    roleTitle: string;
  } | null>(null);

  const metrics = filterClassifiedData(buildSanctumMetrics(standbyRoster.length), 'MD');
  const memberParam = searchParams.get('member');
  const deptParam = searchParams.get('dept');

  const selectedMemberProfile = useMemo(
    () => resolveSanctumMemberProfile(memberParam, liveDelegations),
    [memberParam, liveDelegations]
  );

  useEffect(() => {
    const controller = new AbortController();
    sanctumApiService.fetchTelemetry(controller.signal).then(res => {
      setTelemetry(res.data);
      setTelemetrySource(res.source);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const targetDept = deptParam || selectedMemberProfile?.employee.departmentCode;
    if (targetDept && departments.some(d => d.deptCode === targetDept)) {
      setSelectedDeptCode(targetDept);
    }
  }, [deptParam, selectedMemberProfile, departments, setSelectedDeptCode]);

  const handleCloseMemberDrawer = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('member');
    setSearchParams(next, { replace: true });
  };

  return (
    <div className={styles.container} data-testid="aicc-sanctum-command-center">
      <header className={styles.header}>
        <div className={styles.titleGroup}>
          <button
            type="button"
            data-testid="sanctum-back-to-md-cockpit"
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer shrink-0"
          >
            <ArrowLeft size={13} className="text-red-400" /> MD Cockpit
          </button>
          <span className={styles.badge}>AICC-SANCTUM</span>
          <div>
            <h1 className={styles.h1}>White Caves AI Command Center — Sanctum</h1>
            <p className={styles.subtitle}>
              MD Arslan Malik → COO Zoe → 12 Locked Directors → 108 Managers → 1,296 Asst Mgrs →
              11,664 Supervisors (Diana · Daisy · Mary · Linda · Henry)
            </p>
          </div>
        </div>
        <div className={styles.execCard}>
          <div className={`${styles.execAvatar} bg-red-600 text-white font-black text-lg`}>Z</div>
          <div className={styles.execInfo}>
            <span className={styles.execLabel}>REPORTS TO ARSLAN MALIK (MD)</span>
            <span className={styles.execName}>{executiveCoo.name}</span>
            <span className={styles.execSub}>{executiveCoo.roleTitle}</span>
          </div>
          <span className={styles.execPill}>ONLINE • 15M SLA</span>
        </div>
      </header>

      <div className="space-y-4 mb-5">
        <SovereignCouncilBar nodes={telemetry.council} source={telemetrySource} />
        <MeshTopologyMatrix />
        <OpsTelemetryDock ops={telemetry.opsTelemetry} />
      </div>
      {governanceNotice && (
        <div className="mb-3 px-4 py-2 rounded-lg bg-red-500/15 border border-red-500/40 text-xs text-red-200">
          {governanceNotice}
        </div>
      )}
      <div className={styles.metricsGrid}>
        {metrics.map(m => (
          <div key={m.label} className={styles.metricCard}>
            <span className={styles.metricLabel}>{m.label}</span>
            <span className={styles.metricValue}>{m.val}</span>
            <span className={styles.metricSub}>{m.sub}</span>
          </div>
        ))}
      </div>
      <SupervisorTelemetryCards
        onSelectChain={chain => setSelectedSquadChain(chain)}
        onOpenWorkspace={route => navigate(route)}
      />
      <ZoeCooProfileCard executiveCoo={executiveCoo} />
      <main className={styles.main}>
        <SanctumDepartmentSidebar
          departments={departments}
          selectedDeptCode={selectedDeptCode}
          draggedAgentId={draggedAgentId}
          onSelectDept={setSelectedDeptCode}
          onTransferManager={transferManagerToDepartment}
          onClearDraggedAgent={() => setDraggedAgentId(null)}
        />
        <div className={styles.board}>
          <div className={styles.directorBanner}>
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-md bg-[#EF4444] shrink-0" />
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span>{selectedDepartment?.name}</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {selectedDepartment?.deptCode}
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Director:{' '}
                  <strong className="text-white">{selectedDepartment?.director.name}</strong> (
                  {selectedDepartment?.director.code}) • Reports to AI Zoe (WC-COO-01) → Arslan
                  Malik (MD)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search
                  size={13}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                />
                <input
                  type="text"
                  aria-label="Search manager"
                  placeholder="Search manager..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#EF4444] w-48"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear manager search"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowAdd(v => !v)}
                className={styles.btnPrimary}
              >
                <Plus size={13} /> Add Manager
              </button>
            </div>
          </div>
          {selectedDepartment && (
            <DirectorResponsibilitiesPanel
              dirCode={selectedDepartment.director.code}
              deptCode={selectedDepartment.deptCode}
            />
          )}
          {showAdd && selectedDepartment && (
            <SanctumAddManagerForm
              deptCode={selectedDepartment.deptCode}
              onCreateManager={createManager}
              onCancel={() => setShowAdd(false)}
            />
          )}
          {filteredManagers.length === 0 ? (
            <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/50 text-center">
              <p className="text-sm font-semibold text-slate-300">
                No managers match &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-2 text-xs font-semibold text-[#EF4444] hover:underline cursor-pointer"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className={styles.managersGrid}>
              {filteredManagers.map(mgr => (
                <SanctumManagerCard
                  key={mgr.id}
                  mgr={mgr}
                  deptCode={selectedDepartment.deptCode}
                  totalManagers={selectedDepartment.managers.length}
                  draggedAgentId={draggedAgentId}
                  onDragStart={setDraggedAgentId}
                  onSwapById={swapManagersById}
                  onDragEndReset={() => setDraggedAgentId(null)}
                  onSwapSlots={swapManagerSlots}
                  onToggleFractal={m => {
                    const deptSlot = Number(selectedDepartment.deptCode.replace('DEPT-', '')) || 1;
                    setSelectedFractalMgr(
                      selectedFractalMgr?.code === m.code
                        ? null
                        : {
                            deptSlot,
                            managerSlot: m.slot || 1,
                            code: m.code,
                            name: m.name,
                            roleTitle: m.roleTitle,
                          }
                    );
                  }}
                  onDemoteToStandby={demoteToStandby}
                />
              ))}
            </div>
          )}
          {selectedFractalMgr && (
            <ManagerFractalSubtreePanel
              deptSlot={selectedFractalMgr.deptSlot}
              managerSlot={selectedFractalMgr.managerSlot}
              managerCode={selectedFractalMgr.code}
              managerName={selectedFractalMgr.name}
              roleTitle={selectedFractalMgr.roleTitle}
            />
          )}
          <OperationalSupervisorsChainPanel
            onOpenWorkspace={route => navigate(route)}
            onInspectChain={chain => {
              setSelectedDeptCode(chain.deptCode);
              setSelectedFractalMgr({
                deptSlot: chain.deptSlot,
                managerSlot: chain.managerSlot,
                code: chain.manager.code,
                name: chain.manager.name,
                roleTitle: chain.manager.roleTitle,
              });
            }}
          />
          <DaisyLeasingHierarchyPanel />
          <SanctumDelegationPanel delegations={liveDelegations} />
          <LifecycleGovernancePanel />
        </div>
      </main>
      {selectedSquadChain && (
        <SupervisorSquadDetailModal
          chain={selectedSquadChain}
          onClose={() => setSelectedSquadChain(null)}
          onOpenWorkspace={route => navigate(route)}
        />
      )}
      {selectedMemberProfile && (
        <SanctumMemberDetailDrawer
          profile={selectedMemberProfile}
          onClose={handleCloseMemberDrawer}
        />
      )}
    </div>
  );
};

export default AiccSanctumView;
