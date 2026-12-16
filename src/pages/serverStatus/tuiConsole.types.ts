// src/pages/serverStatus/tuiConsole.types.ts
export type TuiSeverityFilter = 'ALL' | 'INFO' | 'WARN' | 'ERROR';

export type TuiServiceFilter = 'ALL' | 'SERVER' | 'TUNNEL' | 'LINDA' | 'DB' | 'AEGIS';

export type ServiceMatrixStatus = 'ONLINE' | 'DEGRADED' | 'OFFLINE' | 'CHECKING';

export interface ServiceMatrixItem {
  id: 'server' | 'frontend' | 'web' | 'aegis-ui' | 'tunnel';
  label: string;
  portLabel: string;
  status: ServiceMatrixStatus;
  latencyMs: number | null;
  uptimeLabel: string;
  detail: string;
}

export interface TuiQuickAction {
  id:
    | 'keypad-1-health'
    | 'keypad-2-fleet'
    | 'keypad-3-recover'
    | 'health'
    | 'gates'
    | 'scan'
    | 'restart-pm2';
  label: string;
  command: string;
  description: string;
}

export interface TuiCommandEntry {
  id: string;
  command: string;
  output: string;
  status: 'OK' | 'ERROR' | 'BLOCKED';
  timestamp: string;
}
