import { describe, expect, it } from 'vitest';
import {
  deriveServiceMatrix,
  filterTelemetryLogs,
  normalizeLogService,
  normalizeLogSeverity,
} from './tuiConsole.fp';
import type { AegisHealthSnapshot, TelemetryLogEntry } from './serverStatus.fp';

describe('tuiConsole.fp', () => {
  it('normalizes log severity and service accurately', () => {
    const errEntry: TelemetryLogEntry = {
      id: '1',
      severity: 'ERROR',
      source: 'cloudflare-tunnel',
      message: 'Tunnel disconnect',
      timestamp: '2026-12-03T10:00:00Z',
    };
    expect(normalizeLogSeverity(errEntry)).toBe('ERROR');
    expect(normalizeLogService(errEntry)).toBe('TUNNEL');
  });

  it('filters telemetry logs by severity and service', () => {
    const logs: TelemetryLogEntry[] = [
      {
        id: '1',
        level: 'info',
        source: 'server',
        message: 'ok',
        timestamp: '2026-12-03T10:00:00Z',
      },
      { id: '2', level: 'warn', source: 'linda', message: 'qr', timestamp: '2026-12-03T10:00:01Z' },
      {
        id: '3',
        level: 'error',
        source: 'prisma-db',
        message: 'timeout',
        timestamp: '2026-12-03T10:00:02Z',
      },
    ];
    expect(filterTelemetryLogs(logs, 'ALL', 'ALL')).toHaveLength(3);
    expect(filterTelemetryLogs(logs, 'WARN', 'LINDA')).toHaveLength(1);
    expect(filterTelemetryLogs(logs, 'ERROR', 'SERVER')).toHaveLength(0);
  });

  it('derives 5 service matrix cards including ports and tunnel', () => {
    const snapshot: AegisHealthSnapshot = {
      status: 'OK',
      timestamp: '2026-12-03T10:00:00Z',
      uptimeSeconds: 3660,
      tunnel: { status: 'CONNECTED', publicHost: 'server.whitecaves.com' },
    };
    const matrix = deriveServiceMatrix(snapshot, 18, false);
    expect(matrix).toHaveLength(5);
    expect(matrix.map(m => m.portLabel)).toEqual([':5001', ':3000', ':3001', ':3333', 'http2']);
    expect(matrix[0]?.status).toBe('ONLINE');
    expect(matrix[4]?.status).toBe('ONLINE');
  });
});
