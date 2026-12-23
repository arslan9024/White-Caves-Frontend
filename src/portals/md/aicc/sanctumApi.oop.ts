import { SANCTUM_FALLBACK_TELEMETRY, SANCTUM_TELEMETRY_ENDPOINT } from './sanctumSelectors.fp';
import type { SanctumTelemetryPayload } from './sanctumTelemetry.types';

export interface SanctumApiResult {
  ok: boolean;
  source: 'LIVE' | 'FALLBACK';
  data: SanctumTelemetryPayload;
  error?: string;
}

class SanctumApiService {
  private readonly endpoint: string;

  constructor(endpoint = SANCTUM_TELEMETRY_ENDPOINT) {
    this.endpoint = endpoint;
  }

  async fetchTelemetry(signal?: AbortSignal): Promise<SanctumApiResult> {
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
          data: SANCTUM_FALLBACK_TELEMETRY,
          error: `HTTP ${response.status}`,
        };
      }

      const json = (await response.json()) as { ok?: boolean; data?: SanctumTelemetryPayload };
      if (!json?.ok || !json.data) {
        return {
          ok: false,
          source: 'FALLBACK',
          data: SANCTUM_FALLBACK_TELEMETRY,
          error: 'Invalid payload',
        };
      }

      return { ok: true, source: 'LIVE', data: json.data };
    } catch (err) {
      return {
        ok: false,
        source: 'FALLBACK',
        data: SANCTUM_FALLBACK_TELEMETRY,
        error: err instanceof Error ? err.message : 'Network error',
      };
    }
  }
}

export const sanctumApiService = new SanctumApiService();
