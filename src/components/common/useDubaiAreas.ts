import { useEffect, useState } from 'react';
import {
  fetchCountries,
  fetchDubaiAreas,
  fetchEmirates,
  type CountryOption,
  type DubaiAreaOption,
  type EmirateOption,
} from './dubaiAreas.api';

export function useDubaiAreas(countrySlug = 'united-arab-emirates', emirateSlug = 'dubai') {
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [emirates, setEmirates] = useState<EmirateOption[]>([]);
  const [areas, setAreas] = useState<DubaiAreaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchCountries()
      .then(res => {
        if (active && res.ok && res.data) {
          setCountries(res.data);
        }
      })
      .catch(() => {
        // Non-fatal: fallback to default UAE option
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetchEmirates(countrySlug)
      .then(res => {
        if (active && res.ok && res.data) {
          setEmirates(res.data);
        }
      })
      .catch(() => {
        // Non-fatal: fallback to default Dubai option
      });
    return () => {
      active = false;
    };
  }, [countrySlug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchDubaiAreas(emirateSlug)
      .then(res => {
        if (!active) return;
        if (res.ok && res.data) {
          setAreas(res.data);
          setError(null);
        } else {
          setError(res.error ?? 'Failed to load areas');
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load areas');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [emirateSlug]);

  return { countries, emirates, areas, loading, error };
}
