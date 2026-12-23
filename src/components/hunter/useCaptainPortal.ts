import { useCallback, useEffect, useMemo, useState } from 'react';
import { CAPTAIN_API_ENDPOINTS, INITIAL_CAPTAIN_LOOKUP_FORM } from './captainPortal.constants';
import {
  createLeadFromOwner,
  filterInventoryByPurpose,
  hasLookupCriteria,
  syncInventoryFromLead,
} from './captainPortal.fp';
import type {
  CaptainInventoryItem,
  CaptainLeadItem,
  CaptainLeadStatus,
  CaptainLookupForm,
  CaptainOwnerDetails,
  CaptainTabId,
} from './captainPortal.types';

export function useCaptainPortal() {
  const [activeTab, setActiveTab] = useState<CaptainTabId>('lookup');
  const [form, setForm] = useState<CaptainLookupForm>(INITIAL_CAPTAIN_LOOKUP_FORM);
  const [isSearching, setIsSearching] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [ownerResult, setOwnerResult] = useState<CaptainOwnerDetails | null>(null);
  const [leads, setLeads] = useState<CaptainLeadItem[]>([]);
  const [inventory, setInventory] = useState<CaptainInventoryItem[]>([]);

  const updateFormField = useCallback(
    <K extends keyof CaptainLookupForm>(field: K, value: CaptainLookupForm[K]) => {
      setForm(prev => ({ ...prev, [field]: value }));
    },
    []
  );

  const lookupOwner = useCallback(async () => {
    if (!hasLookupCriteria(form)) {
      setLookupError(
        'Enter at least one property identifier (Cluster, Unit, DEWA, Municipality, or Registration #).'
      );
      return { ok: false, status: 'VALIDATION_ERROR' };
    }
    setIsSearching(true);
    setLookupError(null);
    try {
      const params = new URLSearchParams();
      params.set('area', form.area);
      if (form.cluster.trim()) params.set('cluster', form.cluster.trim());
      if (form.unitNumber.trim()) params.set('unitNumber', form.unitNumber.trim());
      if (form.dewaPremiseNumber.trim())
        params.set('dewaPremiseNumber', form.dewaPremiseNumber.trim());
      if (form.municipalityNumber.trim())
        params.set('municipalityNumber', form.municipalityNumber.trim());
      if (form.registrationNumber.trim())
        params.set('registrationNumber', form.registrationNumber.trim());

      const res = await fetch(`${CAPTAIN_API_ENDPOINTS.OWNER_LOOKUP}?${params.toString()}`);
      if (!res.ok) {
        setOwnerResult(null);
        setLookupError('No matching property owner found in White Caves database.');
        return { ok: false, status: 'NOT_FOUND' };
      }
      const payload = (await res.json()) as { data?: CaptainOwnerDetails };
      if (!payload.data) {
        setOwnerResult(null);
        setLookupError('No matching property owner found.');
        return { ok: false, status: 'NOT_FOUND' };
      }
      setOwnerResult(payload.data);
      return { ok: true, status: 'FOUND', data: payload.data };
    } catch {
      setLookupError('Unable to reach owner lookup service.');
      return { ok: false, status: 'ERROR' };
    } finally {
      setIsSearching(false);
    }
  }, [form]);

  const getMyLeads = useCallback(async () => {
    try {
      const res = await fetch(`${CAPTAIN_API_ENDPOINTS.MY_LEADS}?assignedTo=Mr.%20Jerry`);
      if (!res.ok) return { ok: false, status: 'ERROR' };
      const payload = (await res.json()) as { ok?: boolean; data?: CaptainLeadItem[] };
      if (payload.ok && Array.isArray(payload.data)) {
        setLeads(payload.data);
        return { ok: true, status: 'OK', data: payload.data };
      }
      return { ok: false, status: 'ERROR' };
    } catch {
      return { ok: false, status: 'ERROR' };
    }
  }, []);

  const fetchInventory = useCallback(async (purpose: 'RENT' | 'SALE') => {
    try {
      const res = await fetch(`${CAPTAIN_API_ENDPOINTS.INVENTORY}?type=${purpose}`);
      if (!res.ok) return { ok: false, status: 'ERROR' };
      const payload = (await res.json()) as { ok?: boolean; data?: CaptainInventoryItem[] };
      if (payload.ok && Array.isArray(payload.data)) {
        setInventory(prev => [...prev.filter(item => item.purpose !== purpose), ...payload.data!]);
        return { ok: true, status: 'OK', data: payload.data };
      }
      return { ok: false, status: 'ERROR' };
    } catch {
      return { ok: false, status: 'ERROR' };
    }
  }, []);

  useEffect(() => {
    void getMyLeads();
    void fetchInventory('RENT');
    void fetchInventory('SALE');
  }, [getMyLeads, fetchInventory]);

  const claimOwnerAsLead = useCallback(async () => {
    if (!ownerResult) return { ok: false, status: 'NO_OWNER' };
    try {
      const res = await fetch(CAPTAIN_API_ENDPOINTS.CLAIM_LEAD, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner: ownerResult, assignedTo: 'Mr. Jerry' }),
      });
      if (res.ok) {
        const payload = (await res.json()) as { ok?: boolean; data?: CaptainLeadItem };
        if (payload.ok && payload.data) {
          setLeads(prev => [payload.data!, ...prev]);
          setOwnerResult(null);
          setForm(prev => ({ ...INITIAL_CAPTAIN_LOOKUP_FORM, area: prev.area }));
          setActiveTab('leads');
          return { ok: true, status: 'CLAIMED', data: payload.data };
        }
      }
    } catch {
      // Fallback to local state if offline
    }
    const newLead = createLeadFromOwner(ownerResult, 'Mr. Jerry');
    setLeads(prev => [newLead, ...prev]);
    setOwnerResult(null);
    setForm(prev => ({ ...INITIAL_CAPTAIN_LOOKUP_FORM, area: prev.area }));
    setActiveTab('leads');
    return { ok: true, status: 'CLAIMED', data: newLead };
  }, [ownerResult]);

  const updateLeadStatus = useCallback(async (leadId: string, status: CaptainLeadStatus) => {
    try {
      const res = await fetch(`${CAPTAIN_API_ENDPOINTS.MY_LEADS}/${leadId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const payload = (await res.json()) as {
          ok?: boolean;
          data?: { lead: CaptainLeadItem; inventory: CaptainInventoryItem | null };
        };
        if (payload.ok && payload.data) {
          setLeads(prev => prev.map(lead => (lead.id === leadId ? payload.data!.lead : lead)));
          setInventory(invPrev => syncInventoryFromLead(payload.data!.lead, invPrev));
          return { ok: true, status: 'UPDATED', data: payload.data };
        }
      }
    } catch {
      // Fallback to local state if offline
    }
    setLeads(prev =>
      prev.map(lead => {
        if (lead.id !== leadId) return lead;
        const updated: CaptainLeadItem = {
          ...lead,
          status,
          updatedAt: new Date().toISOString(),
        };
        setInventory(invPrev => syncInventoryFromLead(updated, invPrev));
        return updated;
      })
    );
    return { ok: true, status: 'UPDATED' };
  }, []);

  const rentInventory = useMemo(() => filterInventoryByPurpose(inventory, 'RENT'), [inventory]);
  const saleInventory = useMemo(() => filterInventoryByPurpose(inventory, 'SALE'), [inventory]);

  return {
    activeTab,
    setActiveTab,
    form,
    updateFormField,
    isSearching,
    lookupError,
    ownerResult,
    lookupOwner,
    claimOwnerAsLead,
    getMyLeads,
    fetchInventory,
    leads,
    updateLeadStatus,
    rentInventory,
    saleInventory,
  };
}
