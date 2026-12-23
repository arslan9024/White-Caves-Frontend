import React, { FC, useState, useMemo, useCallback } from 'react';
import type { Property } from '../../mocks/dubaiRealEstateMocks';
import { usePropertySearchInventory } from './usePropertySearchInventory';
import {
  type EnrichedProperty,
  type SortKey,
  type SortDir,
  type ViewMode,
  type Filters,
  RED,
  WHITE,
  SLATE,
  BORDER,
  CARD_BG,
  TEXT_MUTED,
  statusBadge,
  enrichedProperties,
  currencyKey,
  currencySymbol,
  PropertySearchSidebar,
} from './PropertySearchSidebar';
import { PropertySearchResultsGrid } from './PropertySearchResultsGrid';
import { PropertySearchDetailPanel } from './PropertySearchDetailPanel';

export const PropertySearchPanel: FC = () => {
  const [filters, setFilters] = useState<Filters>({
    query: '',
    communities: [],
    developers: [],
    status: 'ALL',
    minPrice: 0,
    maxPrice: 20000000,
    minBeds: 0,
    minSqft: 0,
    currency: 'AED',
  });
  const [sortKey, setSortKey] = useState<SortKey>('priceAED');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [page, setPage] = useState(1);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isVerifyingDLD, setIsVerifyingDLD] = useState(false);
  const [dldVerifiedResult, setDldVerifiedResult] = useState<null | {
    permitValid: boolean;
    ownerVerified: boolean;
    titleDeedNo: string;
  }>(null);
  const [toasts, setToasts] = useState<Array<{ id: number; message: string; color: string }>>([]);

  const showToast = useCallback((message: string, color = RED) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, color }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3200);
  }, []);
  const { properties } = usePropertySearchInventory();

  const PAGE_SIZE = viewMode === 'grid' ? 12 : 20;

  const filtered = useMemo(() => {
    return properties
      .filter(p => {
        const q = filters.query.toLowerCase();
        const matchQuery =
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.community.toLowerCase().includes(q) ||
          p.developer.toLowerCase().includes(q);
        const matchCom =
          filters.communities.length === 0 || filters.communities.includes(p.community);
        const matchDev =
          filters.developers.length === 0 || filters.developers.includes(p.developer);
        const matchStatus = filters.status === 'ALL' || p.status === filters.status;
        const matchPrice = p.priceAED >= filters.minPrice && p.priceAED <= filters.maxPrice;
        const matchBeds = p.beds >= filters.minBeds;
        const matchSqft = p.sqft >= filters.minSqft;
        return (
          matchQuery && matchCom && matchDev && matchStatus && matchPrice && matchBeds && matchSqft
        );
      })
      .sort((a, b) => {
        const aVal = sortKey === 'title' ? a.title : Number(a[sortKey as keyof Property]);
        const bVal = sortKey === 'title' ? b.title : Number(b[sortKey as keyof Property]);
        if (typeof aVal === 'string')
          return sortDir === 'asc'
            ? aVal.localeCompare(bVal as string)
            : (bVal as string).localeCompare(aVal);
        return sortDir === 'asc' ? aVal - (bVal as number) : (bVal as number) - aVal;
      });
  }, [filters, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleFilter = (key: 'communities' | 'developers', val: string) => {
    setFilters(f => ({
      ...f,
      [key]: f[key].includes(val) ? f[key].filter(v => v !== val) : [...f[key], val],
    }));
    setPage(1);
  };

  const clearAll = () => {
    setFilters({
      query: '',
      communities: [],
      developers: [],
      status: 'ALL',
      minPrice: 0,
      maxPrice: 20000000,
      minBeds: 0,
      minSqft: 0,
      currency: 'AED',
    });
    setPage(1);
  };

  const priceDisplay = (p: Property) => {
    const val = p[currencyKey[filters.currency] as keyof Property] as number;
    return `${currencySymbol[filters.currency]} ${val.toLocaleString()}`;
  };

  return (
    <div className="min-h-[80vh] bg-white p-6">
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h2 className="m-0 text-2xl font-extrabold text-slate-900">
            🏠 Advanced Property Search
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            {filtered.length} of {properties.length} properties · Multi-filter · Multi-currency
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            {(['AED', 'USD', 'EUR', 'GBP'] as const).map(cur => (
              <button
                key={cur}
                onClick={() => setFilters(f => ({ ...f, currency: cur }))}
                className={`cursor-pointer border-0 px-2.5 py-1.5 text-xs font-bold ${
                  filters.currency === cur
                    ? 'bg-slate-900 text-white'
                    : 'bg-transparent text-slate-900'
                }`}
              >
                {cur}
              </button>
            ))}
          </div>
          <div className="flex overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            {(['grid', 'table'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => {
                  setViewMode(mode);
                  setPage(1);
                }}
                className={`cursor-pointer border-0 px-3 py-1.5 text-xs font-bold ${
                  viewMode === mode ? 'bg-red-500 text-white' : 'bg-transparent text-slate-900'
                }`}
              >
                {mode === 'grid' ? '⊞ Grid' : '☰ Table'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[260px_1fr] gap-5">
        <PropertySearchSidebar
          filters={filters}
          setFilters={setFilters}
          setPage={setPage}
          toggleFilter={toggleFilter}
          clearAll={clearAll}
        />

        <div>
          <div className="mb-4 flex items-center justify-between">
            <div className="text-sm text-slate-500">
              Showing{' '}
              <strong>
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)}
              </strong>{' '}
              of <strong>{filtered.length}</strong>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Sort by:</span>
              <select
                value={sortKey}
                onChange={e => setSortKey(e.target.value as SortKey)}
                className="rounded-md border border-slate-200 px-2 py-1 text-xs"
              >
                <option value="priceAED">Price</option>
                <option value="sqft">Area (sqft)</option>
                <option value="beds">Bedrooms</option>
                <option value="title">Name</option>
              </select>
              <button
                onClick={() => setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))}
                className="cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold"
              >
                {sortDir === 'asc' ? '↑ Asc' : '↓ Desc'}
              </button>
            </div>
          </div>
          <PropertySearchResultsGrid
            viewMode={viewMode}
            paged={paged}
            selectedProperty={selectedProperty}
            setSelectedProperty={setSelectedProperty}
            currency={filters.currency}
            priceDisplay={priceDisplay}
            page={page}
            totalPages={totalPages}
            setPage={setPage}
          />

          {selectedProperty && (
            <PropertySearchDetailPanel
              selectedProperty={selectedProperty}
              setSelectedProperty={setSelectedProperty}
              isVerifyingDLD={isVerifyingDLD}
              setIsVerifyingDLD={setIsVerifyingDLD}
              dldVerifiedResult={dldVerifiedResult}
              setDldVerifiedResult={setDldVerifiedResult}
              showToast={showToast}
            />
          )}
        </div>
      </div>
      {toasts.length > 0 && (
        <div className="pointer-events-none fixed right-6 bottom-6 z-[9999] flex flex-col gap-2.5">
          {toasts.map(t => (
            <div
              key={t.id}
              className="max-w-[360px] rounded-[10px] bg-slate-900 px-[18px] py-3 text-sm font-semibold text-white shadow-lg"
            >
              {t.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PropertySearchPanel;
