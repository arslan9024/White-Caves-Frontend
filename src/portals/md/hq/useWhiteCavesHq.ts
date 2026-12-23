import { useEffect, useMemo, useState } from 'react';
import { HQ_FALLBACK_OVERVIEW, TOWER_FLOORS } from './hq.constants';
import { hqApiService } from './hqApi.oop';
import { buildMaskedRegistryRows, selectFloorByNumber } from './hubSelectors.fp';
import type { HubOverviewPayload, RegistryTabId } from './hq.types';

export function useWhiteCavesHq() {
  const [overview, setOverview] = useState<HubOverviewPayload>(HQ_FALLBACK_OVERVIEW);
  const [dataSource, setDataSource] = useState<'LIVE' | 'FALLBACK'>('FALLBACK');
  const [selectedFloorNumber, setSelectedFloorNumber] = useState<number>(13);
  const [activeRegistryTab, setActiveRegistryTab] = useState<RegistryTabId>('properties');
  const [revealSensitive, setRevealSensitive] = useState<boolean>(false);

  useEffect(() => {
    const controller = new AbortController();
    hqApiService.fetchHubOverview(controller.signal).then(result => {
      setOverview(result.data);
      setDataSource(result.source);
    });
    return () => controller.abort();
  }, []);

  const selectedFloor = useMemo(
    () => selectFloorByNumber(TOWER_FLOORS, selectedFloorNumber),
    [selectedFloorNumber]
  );

  const registryRows = useMemo(() => {
    const liveRows = overview.registryPreviews?.[activeRegistryTab];
    if (dataSource === 'LIVE' && liveRows && liveRows.length > 0) {
      return liveRows;
    }
    return buildMaskedRegistryRows(activeRegistryTab, revealSensitive);
  }, [overview.registryPreviews, dataSource, activeRegistryTab, revealSensitive]);

  return {
    overview,
    dataSource,
    floors: TOWER_FLOORS,
    selectedFloor,
    selectedFloorNumber,
    setSelectedFloorNumber,
    activeRegistryTab,
    setActiveRegistryTab,
    revealSensitive,
    setRevealSensitive,
    registryRows,
  };
}
