import { HQ_API_ENDPOINT, HQ_FALLBACK_OVERVIEW } from './hq.constants';
import type { HubOverviewPayload } from './hq.types';

export interface HqApiResult {
  ok: boolean;
  source: 'LIVE' | 'FALLBACK';
  data: HubOverviewPayload;
  error?: string;
}

export class HqApiService {
  private readonly endpoint: string;

  constructor(endpoint = HQ_API_ENDPOINT) {
    this.endpoint = endpoint;
  }

  async fetchHubOverview(signal?: AbortSignal): Promise<HqApiResult> {
    try {
      const response = await fetch(this.endpoint, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
        signal,
      });

      if (!response.ok) {
        return {
          ok: false,
          source: 'FALLBACK',
          data: HQ_FALLBACK_OVERVIEW,
          error: `HTTP ${response.status}`,
        };
      }

      const json = (await response.json()) as { ok?: boolean; data?: HubOverviewPayload };
      if (!json?.ok || !json.data) {
        return {
          ok: false,
          source: 'FALLBACK',
          data: HQ_FALLBACK_OVERVIEW,
          error: 'Invalid payload',
        };
      }

      return { ok: true, source: 'LIVE', data: json.data };
    } catch (err) {
      return {
        ok: false,
        source: 'FALLBACK',
        data: HQ_FALLBACK_OVERVIEW,
        error: err instanceof Error ? err.message : 'Network error',
      };
    }
  }
}

export const hqApiService = new HqApiService();
