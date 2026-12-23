export interface CountryOption {
  id: string;
  slug: string;
  name: string;
  isoCode: string;
  dialCode: string | null;
  sortOrder: number;
}

export interface EmirateOption {
  id: string;
  slug: string;
  name: string;
  code: string;
  countryId: string | null;
  sortOrder: number;
}

export interface DubaiAreaOption {
  id: string;
  slug: string;
  name: string;
  developer: string | null;
  category: string | null;
  emirateId: string | null;
  isPriority: boolean;
  sortOrder: number;
}

export interface CountriesResponse {
  ok: boolean;
  status: string;
  data?: CountryOption[];
  error?: string;
}

export interface EmiratesResponse {
  ok: boolean;
  status: string;
  data?: EmirateOption[];
  error?: string;
}

export interface DubaiAreasResponse {
  ok: boolean;
  status: string;
  data?: DubaiAreaOption[];
  error?: string;
}

export async function fetchCountries(): Promise<CountriesResponse> {
  const res = await fetch('/api/dubai-areas/countries', {
    headers: { Accept: 'application/json' },
    credentials: 'include',
  });
  if (!res.ok) {
    return { ok: false, status: 'ERROR', error: `HTTP ${res.status}` };
  }
  return (await res.json()) as CountriesResponse;
}

export async function fetchEmirates(countrySlug?: string): Promise<EmiratesResponse> {
  const query = countrySlug ? `?countrySlug=${encodeURIComponent(countrySlug)}` : '';
  const res = await fetch(`/api/dubai-areas/emirates${query}`, {
    headers: { Accept: 'application/json' },
    credentials: 'include',
  });
  if (!res.ok) {
    return { ok: false, status: 'ERROR', error: `HTTP ${res.status}` };
  }
  return (await res.json()) as EmiratesResponse;
}

export async function fetchDubaiAreas(emirateSlug?: string): Promise<DubaiAreasResponse> {
  const query = emirateSlug ? `?emirateSlug=${encodeURIComponent(emirateSlug)}` : '';
  const res = await fetch(`/api/dubai-areas${query}`, {
    headers: { Accept: 'application/json' },
    credentials: 'include',
  });
  if (!res.ok) {
    return { ok: false, status: 'ERROR', error: `HTTP ${res.status}` };
  }
  return (await res.json()) as DubaiAreasResponse;
}
