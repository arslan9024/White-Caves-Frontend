// ============================================================================
// FILE: White-Caves-Frontend/src/features/whatsapp/components/FleetHealthSummaryBadge.tsx
// AEGIS V6.0 | Shared AIAMS & Header Live Fleet Telemetry Badge (< 350 lines)
// ============================================================================

import React, { useEffect, useState } from 'react';
import { WHATSAPP_FLEET_API_ROUTES } from '../whatsappFleetApi.constants';
import { Link } from 'react-router-dom';
import { computeFleetStatusCounts, hydrateFleetMap } from '../logic/fleetMapStore.fp';
import type { FleetSim } from '../types/fleet.types';

const FleetHealthSummaryBadge: React.FC = () => {
  const [readyCount, setReadyCount] = useState<number>(0);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [masterVerified, setMasterVerified] = useState<boolean>(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const res = await fetch(WHATSAPP_FLEET_API_ROUTES.HEALTH);
        if (!res.ok || !active) return;
        const data = await res.json();
        const list: FleetSim[] = Array.isArray(data?.sims) ? data.sims : [];
        const map = hydrateFleetMap(list);
        const counts = computeFleetStatusCounts(map);

        if (!active) return;
        setReadyCount(counts.READY);
        setTotalCount(counts.ALL);

        let isMasterOk = false;
        for (const sim of map.values()) {
          if (sim.role === 'MASTER' && sim.status === 'READY' && sim.threeWayVerified) {
            isMasterOk = true;
            break;
          }
        }
        setMasterVerified(isMasterOk);
      } catch {
        // Non-blocking telemetry badge
      }
    };

    void load();
    const timer = window.setInterval(() => void load(), 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  return (
    <Link
      to="/server-status/tui-console/tui-campaigns/whatsapp-fleet"
      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:border-emerald-500/60 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
    >
      <span
        className={`h-2 w-2 rounded-full ${
          masterVerified && readyCount > 0 ? 'bg-emerald-500' : 'bg-amber-500'
        }`}
      />
      <span>
        WhatsApp Fleet: <strong>{readyCount}</strong>/{totalCount} READY
      </span>
      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] dark:bg-slate-900">
        {masterVerified ? 'MASTER 3-WAY OK' : 'CHECK MASTER'}
      </span>
    </Link>
  );
};
