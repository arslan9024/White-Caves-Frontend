import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { QUICK_SEARCH_CATEGORIES } from './CavesFloatingSearch.data';
import { MASTER_35_AI_ASSISTANTS } from '../../data/assistants35Registry.data';
import { authFetch } from '../../utils/authFetch';

interface SearchResultItem {
  id: string;
  title: string;
  sub: string;
  badge: string;
  path: string;
}

interface ApiPropertySummary {
  id: string;
  title?: string;
  community?: string;
  location?: string;
  bedrooms?: number;
  price?: number;
  annualRent?: number;
}

export const useFloatingSearchLogic = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [liveProperties, setLiveProperties] = useState<SearchResultItem[]>([]);

  const toggleSearch = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  const closeSearch = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Global ⌘K / Ctrl+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    const q = query.trim();
    if (!isOpen || q.length < 2) {
      setLiveProperties([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await authFetch(`/api/properties?search=${encodeURIComponent(q)}&pageSize=5`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const payload = await res.json();
        const rows: ApiPropertySummary[] = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
            ? payload.data
            : Array.isArray(payload?.properties)
              ? payload.properties
              : [];
        setLiveProperties(
          rows.slice(0, 5).map(p => {
            const amount = p.price ?? p.annualRent;
            const priceLabel = typeof amount === 'number' ? `AED ${amount.toLocaleString('en-US')}` : 'Price on request';
            const bedsLabel = typeof p.bedrooms === 'number' ? `${p.bedrooms} BR` : 'Unit';
            const areaLabel = p.community || p.location || 'Dubai';
            return {
              id: `PROP-${p.id}`,
              title: p.title || `${areaLabel} Residence`,
              sub: `${areaLabel} · ${bedsLabel} · ${priceLabel}`,
              badge: p.community || 'Property',
              path: `/properties/${encodeURIComponent(p.id)}`,
            };
          })
        );
      } catch {
        // Ignore aborted or network-unavailable search requests
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [isOpen, query]);

  const searchResults = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) {
      // Default trending results
      return [
        { id: 'TREND-1', title: 'DAMAC Hills 2 — Luxury Villa Cluster', sub: '85 Live Listings · Starting AED 1.2M', badge: 'DH2 Hub', path: '/properties' },
        { id: 'TREND-2', title: 'Palm Jumeirah — Signature Beachfront Mansions', sub: '42 Verified Listings · Private Pools', badge: 'Ultra Prime', path: '/properties' },
        { id: 'TREND-3', title: 'AI Nadia — Ejari Automation Engine', sub: 'Portfolio Management & Residential Leasing', badge: 'AI Assistant', path: '/crm' },
        { id: 'TREND-4', title: 'Downtown Dubai — Burj Crown & Opera District', sub: '68 Listings · High Yield Investment', badge: 'Secondary', path: '/properties' },
        { id: 'TREND-5', title: 'AI Sentinel — IoT Maintenance Dispatcher', sub: 'Asset Management & Facilities (DH2)', badge: 'AI Assistant', path: '/crm' },
      ];
    }

    const matchedAssistants = MASTER_35_AI_ASSISTANTS.filter(a =>
      a.name.toLowerCase().includes(q) ||
      a.title.toLowerCase().includes(q) ||
      a.departmentName.toLowerCase().includes(q) ||
      a.code.toLowerCase().includes(q)
    ).map(a => ({
      id: `AI-${a.id}`,
      title: `${a.name} — ${a.title}`,
      sub: `${a.departmentName} · SLA ${a.slaResponseTime}`,
      badge: a.code,
      path: '/crm',
    }));

    return [...matchedAssistants, ...liveProperties];
  }, [query, liveProperties]);

  const handleResultClick = useCallback((path: string) => {
    setIsOpen(false);
    navigate(path);
  }, [navigate]);

  return {
    isOpen,
    query,
    setQuery,
    activeCategory,
    setActiveCategory,
    categories: QUICK_SEARCH_CATEGORIES,
    searchResults,
    toggleSearch,
    closeSearch,
    handleResultClick,
  };
};

