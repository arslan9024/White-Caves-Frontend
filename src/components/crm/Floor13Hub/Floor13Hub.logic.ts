import { FLOOR13_BENTO_KPIS, AICC_SANCTUM_SUMMARY, type BentoKpiItem } from './Floor13Hub.data';

export interface Floor13HubState {
  kpis: BentoKpiItem[];
  sanctum: typeof AICC_SANCTUM_SUMMARY;
  totalPipelineAed: number;
}

export function getFloor13HubState(): Floor13HubState {
  return {
    kpis: FLOOR13_BENTO_KPIS,
    sanctum: AICC_SANCTUM_SUMMARY,
    totalPipelineAed: 1_485_000,
  };
}
