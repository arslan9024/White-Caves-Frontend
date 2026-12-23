import { useState, useEffect } from 'react';
import { authFetch } from '../../utils/authFetch';
import { type EnrichedProperty, enrichedProperties } from './PropertySearchSidebar';

export interface PropertySearchInventoryState {
  readonly properties: EnrichedProperty[];
  readonly loading: boolean;
  readonly error: string | null;
}

function mapApiRowToEnrichedProperty(p: Record<string, unknown>, index: number): EnrichedProperty {
  const basePrice = Number(p.price ?? p.annualRent ?? 0);
  return {
    ...(p as unknown as EnrichedProperty),
    id: String(p.id ?? `prop-${index}`),
    title: String(p.title ?? 'Dubai Residence'),
    community: String(p.community ?? p.location ?? 'Dubai'),
    developer: String(p.developer ?? 'White Caves'),
    status: String(p.status ?? 'Available') as EnrichedProperty['status'],
    priceAED: Number(p.priceAED ?? basePrice),
    priceUSD: Number(p.priceUSD ?? Math.round(basePrice / 3.6725)),
    priceEUR: Number(p.priceEUR ?? Math.round(basePrice / 4.0)),
    priceGBP: Number(p.priceGBP ?? Math.round(basePrice / 4.65)),
    beds: Number(p.beds ?? p.bedrooms ?? 0),
    sqft: Number(p.sqft ?? p.areaSqft ?? 0),
    propType: String(p.propType ?? p.propertyType ?? 'Villa'),
    imageUrl: String(
      p.imageUrl ?? enrichedProperties[index % enrichedProperties.length]?.imageUrl ?? ''
    ),
  };
}

export function usePropertySearchInventory(): PropertySearchInventoryState {
  const [properties, setProperties] = useState<EnrichedProperty[]>(enrichedProperties);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    authFetch('/api/properties?pageSize=100')
      .then(res => (res.ok ? res.json() : null))
      .then(payload => {
        if (!active) return;
        if (!payload) {
          setLoading(false);
          return;
        }
        const rows = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : Array.isArray(payload?.properties)
              ? payload.properties
              : [];
        if (rows.length > 0) {
          setProperties(
            rows.map((p: Record<string, unknown>, i: number) => mapApiRowToEnrichedProperty(p, i))
          );
        }
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load properties');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { properties, loading, error };
}
