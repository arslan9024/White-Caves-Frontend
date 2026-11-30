import { useCallback, useEffect, useState } from 'react';
import { authFetch } from '../../utils/authFetch';

export interface OccasionCallItem {
  id: string;
  phone: string;
  phoneDigits: string;
  ownerName: string;
  cluster: string;
  whatsappConsent: boolean;
  whatsappRejectionReason: string;
  rejectionLevel: number;
  callConsent: 'PENDING' | 'GRANTED' | 'REJECTED' | 'CALLBACK_LATER';
  callQueueStatus: string;
  callOutcomeNotes: string | null;
  nextOccasionTarget: string;
  forwardedToCallSectionAt: string | null;
  callConsentUpdatedAt: string | null;
}

export interface QueueSummary {
  level1QueuedForCall: number;
  convertedOnCall: number;
  level2PermanentDnc: number;
}

export function useOccasionCallQueue() {
  const [items, setItems] = useState<OccasionCallItem[]>([]);
  const [summary, setSummary] = useState<QueueSummary>({
    level1QueuedForCall: 0,
    convertedOnCall: 0,
    level2PermanentDnc: 0,
  });
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [noteByPhone, setNoteByPhone] = useState<Record<string, string>>({});
  const [reEnableWaByPhone, setReEnableWaByPhone] = useState<Record<string, boolean>>({});
  const [savingPhone, setSavingPhone] = useState<string | null>(null);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/calls/occasion-queue');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setItems(json?.data?.items || []);
      if (json?.data?.summary) setSummary(json.data.summary);
    } catch (err) {
      setBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to load Occasion Call Queue',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const submitSecondConsent = async (
    item: OccasionCallItem,
    callConsent: 'GRANTED' | 'CALLBACK_LATER' | 'REJECTED'
  ) => {
    setSavingPhone(item.phoneDigits);
    setBanner(null);
    try {
      const res = await authFetch(
        `/api/calls/occasion-queue/${encodeURIComponent(item.phoneDigits)}/consent`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            callConsent,
            notes: noteByPhone[item.phoneDigits] || undefined,
            reEnableWhatsapp:
              callConsent === 'GRANTED' ? Boolean(reEnableWaByPhone[item.phoneDigits]) : false,
          }),
        }
      );
      if (!res.ok) throw new Error(`Failed to save call consent (HTTP ${res.status})`);
      setBanner({
        type: 'ok',
        text:
          callConsent === 'REJECTED'
            ? `${item.ownerName} marked Level 2 Permanent DNC (WhatsApp + Phone Call blocked).`
            : callConsent === 'GRANTED'
              ? `Second Consent GRANTED saved for ${item.ownerName}.`
              : `${item.ownerName} scheduled for next important occasion greeting call.`,
      });
      await loadQueue();
    } catch (err) {
      setBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to update call consent',
      });
    } finally {
      setSavingPhone(null);
    }
  };

  return {
    items,
    summary,
    loading,
    banner,
    noteByPhone,
    setNoteByPhone,
    reEnableWaByPhone,
    setReEnableWaByPhone,
    savingPhone,
    loadQueue,
    submitSecondConsent,
  };
}
