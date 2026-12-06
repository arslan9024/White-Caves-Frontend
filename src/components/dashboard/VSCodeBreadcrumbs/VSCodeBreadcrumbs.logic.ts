// FILE: src/components/dashboard/VSCodeBreadcrumbs/VSCodeBreadcrumbs.logic.ts
/**
 * White Caves Real Estate LLC - VSCode Breadcrumbs State Logic
 * Standard: AEGIS Canonical 12-Way Architecture Standard
 * Single Purpose File Law: < 350 lines
 */

import { useState, useMemo, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { BreadcrumbSegment, VSCodeBreadcrumbsProps } from './VSCodeBreadcrumbs.types';
import { getLindaLeafById, LINDA_ALL_LEAVES } from '../../linda/lindaNav.data';
import {
  SUBSYSTEM_TAXONOMY,
  normalizeDashboardRoute,
} from '../../../pages/dashboard/ModernDashboardPage.logic';
import {
  CANONICAL_SUBSYSTEM_MAP,
  LEGACY_FALLBACK_ALIASES,
  SUPERVISOR_WORKBENCH_LABELS,
  SUPERVISOR_SIBLINGS,
} from './VSCodeBreadcrumbs.data';

export function useVSCodeBreadcrumbsLogic(props: VSCodeBreadcrumbsProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const activePath = props.currentPath || location.pathname;

  const [openPopoverIndex, setOpenPopoverIndex] = useState<number | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpenPopoverIndex(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const segments: BreadcrumbSegment[] = useMemo(() => {
    // 1. Root Tier: White Caves HQ
    const segs: BreadcrumbSegment[] = [
      {
        id: 'HQ',
        label: 'White Caves HQ',
        icon: '🏢',
        route: '/dashboard',
        level: 'ROOT',
        siblings: [
          { id: 'MD-COCKPIT', label: 'MD Executive Cockpit', route: '/dashboard' },
          { id: 'AICC-SANCTUM', label: 'AICC-Sanctum 8-Tier Command', route: '/aicc-sanctum' },
          ...Object.entries(CANONICAL_SUBSYSTEM_MAP).map(([key, sys]) => ({
            id: key.toUpperCase(),
            label: sys.label,
            route: sys.root,
          })),
        ],
      },
    ];

    const cleanPath = activePath.replace(/^\/dashboard\/?/, '');
    const rawParts = cleanPath.split('/').filter(Boolean);
    if (rawParts.length === 0) return segs;

    // Resolve subsystem key
    let sysKey = rawParts[0];
    if (sysKey === 'explorer' && rawParts.length > 1) {
      sysKey = LEGACY_FALLBACK_ALIASES[rawParts[1]] || rawParts[1];
    } else if (LEGACY_FALLBACK_ALIASES[sysKey]) {
      sysKey = LEGACY_FALLBACK_ALIASES[sysKey];
    }

    const subsystem = CANONICAL_SUBSYSTEM_MAP[sysKey];
    if (!subsystem) {
      const supInfo = SUPERVISOR_WORKBENCH_LABELS[rawParts[0]];
      if (supInfo) {
        segs.push({
          id: 'AICC-SANCTUM',
          label: 'AICC-Sanctum',
          route: '/aicc-sanctum',
          level: 'SYSTEM',
        });
        segs.push({
          id: rawParts[0].toUpperCase(),
          label: supInfo.label,
          route: supInfo.route,
          level: 'CATEGORY',
          siblings: SUPERVISOR_SIBLINGS,
        });
        if (rawParts[0] === 'linda' && typeof window !== 'undefined') {
          const tab = new URLSearchParams(window.location.search).get('tab');
          const leaf = getLindaLeafById(tab);
          segs.push({
            id: `LINDA-${leaf.id.toUpperCase()}`,
            label: leaf.label,
            route: leaf.route,
            level: 'ENTITY',
            siblings: LINDA_ALL_LEAVES.map(l => ({
              id: l.id.toUpperCase(),
              label: l.label,
              route: l.route,
            })),
          });
        }
        return segs;
      }
      // Unmapped or standalone portal
      rawParts.forEach((p, idx) => {
        segs.push({
          id: p.toUpperCase(),
          label: p,
          route: `/dashboard/${rawParts.slice(0, idx + 1).join('/')}`,
          level: idx === 0 ? 'SYSTEM' : 'CATEGORY',
        });
      });
      return segs;
    }

    // 2. Subsystem Tier: e.g. PMS: Property Portfolio
    segs.push({
      id: sysKey.toUpperCase(),
      label: subsystem.label,
      icon: subsystem.icon,
      route: subsystem.root,
      level: 'SYSTEM',
      siblings: Object.entries(CANONICAL_SUBSYSTEM_MAP).map(([k, s]) => ({
        id: k.toUpperCase(),
        label: s.label,
        route: s.root,
      })),
    });

    // 3. Collection Tier: e.g. Units Inventory / Properties
    const collectionId = rawParts[1] || subsystem.collections[0]?.id;
    if (collectionId) {
      const match = subsystem.collections.find(c => c.id === collectionId);
      const collectionLabel = match
        ? match.label
        : collectionId.charAt(0).toUpperCase() + collectionId.slice(1);
      const collectionRoute = match ? match.route : `/dashboard/${sysKey}/${collectionId}`;

      segs.push({
        id: collectionId.toUpperCase(),
        label: collectionLabel,
        route: collectionRoute,
        level: 'CATEGORY',
        siblings: subsystem.collections.map(c => ({
          id: c.id.toUpperCase(),
          label: c.label,
          route: c.route,
        })),
      });

      // Multi-Tier Drilldown: Support arbitrary depth beyond Tier 4
      // e.g., /dashboard/pms/properties/PROP-108/units/UNIT-402/leases/LEAS-99
      for (let i = 2; i < rawParts.length; i++) {
        const segVal = rawParts[i];
        const isActionOrSubEntity = i % 2 === 1; // alternating sub-collection and record ID
        const subRoute = `/dashboard/${rawParts.slice(0, i + 1).join('/')}`;

        segs.push({
          id: segVal.toUpperCase(),
          label: isActionOrSubEntity
            ? segVal.charAt(0).toUpperCase() + segVal.slice(1)
            : `Record ${segVal}`,
          route: subRoute,
          level: (i === 2 ? 'ENTITY' : 'LEAF') as any,
        });
      }
    }

    return segs;
  }, [activePath]);

  const handleSegmentClick = (route: string) => {
    setOpenPopoverIndex(null);
    if (props.onNavigate) {
      props.onNavigate(route);
    } else {
      navigate(route);
    }
  };

  const togglePopover = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenPopoverIndex(prev => (prev === idx ? null : idx));
  };

  const handleHistoryBack = () => window.history.back();
  const handleHistoryForward = () => window.history.forward();

  return {
    segments,
    openPopoverIndex,
    popoverRef,
    handleSegmentClick,
    togglePopover,
    handleHistoryBack,
    handleHistoryForward,
  };
}
