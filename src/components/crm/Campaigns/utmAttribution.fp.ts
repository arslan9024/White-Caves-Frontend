export type UtmSource = 'tiktok' | 'facebook' | 'instagram' | 'google' | 'whatsapp' | 'direct';

export interface UtmAttribution {
  source: UtmSource;
  campaign?: string;
  medium?: string;
}

const KNOWN_SOURCES: ReadonlySet<string> = new Set([
  'tiktok',
  'facebook',
  'instagram',
  'google',
  'whatsapp',
]);

export function parseUtmAttribution(search: string): UtmAttribution {
  const params = new URLSearchParams(search);
  const raw = (params.get('utm_source') ?? '').toLowerCase();
  const source: UtmSource = KNOWN_SOURCES.has(raw) ? (raw as UtmSource) : 'direct';
  return {
    source,
    campaign: params.get('utm_campaign') ?? undefined,
    medium: params.get('utm_medium') ?? undefined,
  };
}
