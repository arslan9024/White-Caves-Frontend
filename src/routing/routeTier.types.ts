export type DataClassification = 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL';

export type TargetApp = 'white-caves-web' | 'white-caves-frontend';

export interface RouteTierEntry {
  readonly path: string;
  readonly classification: DataClassification;
  readonly targetApp: TargetApp;
  readonly redirectTo?: string;
  readonly mdOnly?: boolean;
  readonly description: string;
}

export interface ClassifiedData<T> {
  readonly classification: DataClassification;
  readonly payload: T;
}

export interface RouteResolutionResult {
  readonly ok: boolean;
  readonly status: 'ALLOW' | 'REDIRECT_WEB' | 'REDIRECT_FRONTEND' | 'FORBIDDEN_CONFIDENTIAL';
  readonly data?: {
    readonly entry: RouteTierEntry;
    readonly targetUrl?: string;
  };
  readonly error?: string;
}
