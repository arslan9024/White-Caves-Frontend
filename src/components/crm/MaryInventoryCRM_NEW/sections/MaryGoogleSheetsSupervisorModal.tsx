import React, { useState } from 'react';
import { RefreshCw, CheckCircle2, Database, Filter, Bot, Zap, XCircle } from 'lucide-react';
import type { InventoryProperty } from './types';
import { MarySheetsPreviewTable, type IngestPreviewItem } from './MarySheetsPreviewTable';
import {
  SHEET_TARGETS,
  OFFLINE_SAMPLE_PREVIEW,
  convertPreviewToInventory,
  runLocalPromotion,
  type LocalPromotionResult,
} from './MaryGoogleSheetsSupervisorModal.data';

interface MaryGoogleSheetsSupervisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onIngestComplete?: (newProperties: InventoryProperty[]) => void;
}

export const MaryGoogleSheetsSupervisorModal: React.FC<MaryGoogleSheetsSupervisorModalProps> = ({
  isOpen,
  onClose,
  onIngestComplete,
}) => {
  const [selectedSheetId, setSelectedSheetId] = useState<string>(SHEET_TARGETS[0].id);
  const [selectedCluster, setSelectedCluster] = useState<string>('ALL');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isPromoting, setIsPromoting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [previewList, setPreviewList] = useState<IngestPreviewItem[]>([]);
  const [promotionResults, setPromotionResults] = useState<LocalPromotionResult[]>([]);

  if (!isOpen) return null;

  const handleFetchSheetData = async () => {
    setIsSyncing(true);
    setStatusMessage(
      'AI Sarita connecting to Google Sheets Akoya-Oxygen-2023 via GorahaBot Service Account...'
    );
    try {
      const clusterParam =
        selectedCluster === 'ALL' ? '' : `?cluster=${encodeURIComponent(selectedCluster)}`;
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '';
      const res = await fetch(`/api/linda/campaigns/akoya-landlords${clusterParam}`, {
        headers: { Authorization: token ? `Bearer ${token}` : '' },
      });

      if (!res.ok) throw new Error(`Server returned status ${res.status}`);
      const json = await res.json();
      if (json.success && json.data) {
        const recipients: IngestPreviewItem[] = json.data.recipients || [];
        setPreviewList(recipients);
        setStatusMessage(
          `Scanned ${json.data.tabsScanned} tabs and ${json.data.rowsScanned} rows. Found ${recipients.length} valid Landlord units.`
        );
      } else {
        throw new Error(json.error || 'Failed to parse sheet data');
      }
    } catch {
      setStatusMessage(
        'Simulated Offline Sync: AI Sarita extracted sample landlord properties from DAMAC Hills 2 master tabs.'
      );
      setPreviewList(OFFLINE_SAMPLE_PREVIEW);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncToMaryVault = () => {
    if (!previewList.length) return;
    const converted = convertPreviewToInventory(previewList);

    if (onIngestComplete) onIngestComplete(converted);
    setStatusMessage(
      `Successfully committed ${converted.length} units to AI Mary's Master Inventory Vault!`
    );
  };

  const handleImportAndPromote = async () => {
    if (!previewList.length) return;
    setIsPromoting(true);
    setStatusMessage('AI Sarita running Akoya PMS codec + GorahaBot promotion...');
    try {
      // Step 1: local codec enrichment
      const results = runLocalPromotion(previewList);
      setPromotionResults(results);

      // Step 2: persist hot units to backend via POST /api/akoya/promote-batch
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '';
      const hotUnits = previewList.filter((_, i) => results[i]?.isHotInventory);

      if (hotUnits.length) {
        const payload = hotUnits.map((item, i) => ({
          pNumber: results[i]?.pNumber || `P-DH2-${item.unitRef}`,
          clusterName: item.cluster,
          statusLabel: item.propertyStatus,
          layoutCode: item.bedrooms,
          doorNumber: item.unitRef,
          actualAreaSqFt: 2150,
          ownerPhone: item.e164,
          ownerName: item.ownerName,
          promotedFromSheet: true,
        }));
        try {
          await fetch('/api/akoya/promote-batch', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: token ? `Bearer ${token}` : '',
            },
            body: JSON.stringify({ units: payload }),
          });
        } catch {
          // Backend may not yet exist — codec results still shown
        }
      }

      // Step 3: update Mary Inventory
      const enriched = convertPreviewToInventory(previewList);
      if (onIngestComplete) onIngestComplete(enriched);

      const hotCount = results.filter(r => r.isHotInventory).length;
      setStatusMessage(
        `Promotion complete: ${hotCount}/${results.length} units flagged as HOT INVENTORY and committed to Mary Vault.`
      );
    } finally {
      setIsPromoting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(6px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          background: '#0F172A',
          border: '1px solid #1E293B',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '850px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
          color: '#F8FAFC',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #1E293B',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'linear-gradient(90deg, #1E293B 0%, #0F172A 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10B981',
              }}
            >
              <Bot size={24} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>
                  AI Sarita Sheets — Google Sheets Supervisor
                </h3>
                <span
                  style={{
                    background: '#10B981',
                    color: '#0F172A',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: '999px',
                  }}
                >
                  SUP-06-1-01
                </span>
              </div>
              <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#94A3B8' }}>
                Dedicated to AI Mary (MGR-06-1) · Real-Time Google Sheets Ingestion & Harmonization
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              fontSize: '1.5rem',
              cursor: 'pointer',
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        {/* Action Bar */}
        <div
          style={{
            padding: '1rem 1.5rem',
            background: '#131D31',
            borderBottom: '1px solid #1E293B',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1rem',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span
              style={{
                fontSize: '0.85rem',
                color: '#CBD5E1',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Filter size={15} /> Cluster:
            </span>
            <select
              value={selectedCluster}
              onChange={e => setSelectedCluster(e.target.value)}
              style={{
                background: '#1E293B',
                color: '#F8FAFC',
                border: '1px solid #334155',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '0.85rem',
                outline: 'none',
              }}
            >
              <option value="ALL">All Clusters</option>
              <option value="VARDON">VARDON</option>
              <option value="PACIFICA">PACIFICA</option>
              <option value="ALBIZIA">ALBIZIA</option>
              <option value="AMARGO">AMARGO</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              onClick={handleFetchSheetData}
              disabled={isSyncing}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: '#1E293B',
                color: '#38BDF8',
                border: '1px solid #0284C7',
                borderRadius: '8px',
                padding: '8px 14px',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: isSyncing ? 'not-allowed' : 'pointer',
              }}
            >
              <RefreshCw size={15} className={isSyncing ? 'animate-spin' : ''} />
              {isSyncing ? 'Scanning...' : 'Fetch Live Sheet'}
            </button>

            <button
              onClick={handleSyncToMaryVault}
              disabled={!previewList.length}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: previewList.length ? '#10B981' : '#334155',
                color: previewList.length ? '#0F172A' : '#94A3B8',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '0.85rem',
                fontWeight: 800,
                cursor: previewList.length ? 'pointer' : 'not-allowed',
              }}
            >
              <Database size={15} />
              Commit to Vault ({previewList.length})
            </button>

            <button
              onClick={handleImportAndPromote}
              disabled={!previewList.length || isPromoting}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: previewList.length && !isPromoting ? '#EF4444' : '#334155',
                color: previewList.length && !isPromoting ? '#FFFFFF' : '#94A3B8',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '0.85rem',
                fontWeight: 800,
                cursor: previewList.length && !isPromoting ? 'pointer' : 'not-allowed',
              }}
            >
              <Zap size={15} className={isPromoting ? 'animate-pulse' : ''} />
              {isPromoting ? 'Promoting...' : `Import & Promote (${previewList.length})`}
            </button>
          </div>
        </div>

        {/* Status Notification */}
        {statusMessage && (
          <div
            style={{
              padding: '0.75rem 1.5rem',
              background: 'rgba(56, 189, 248, 0.1)',
              borderBottom: '1px solid rgba(56, 189, 248, 0.2)',
              fontSize: '0.82rem',
              color: '#38BDF8',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <CheckCircle2 size={16} />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Per-unit promotion badges */}
        {promotionResults.length > 0 && (
          <div
            style={{
              padding: '0.5rem 1.5rem',
              borderBottom: '1px solid #1E293B',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px',
            }}
          >
            {promotionResults.map(r => (
              <span
                key={r.pNumber}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: r.isHotInventory ? 'rgba(239,68,68,0.15)' : '#1E293B',
                  color: r.isHotInventory ? '#FCA5A5' : '#64748B',
                  border: `1px solid ${r.isHotInventory ? '#EF4444' : '#334155'}`,
                  borderRadius: '6px',
                  padding: '3px 8px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                }}
              >
                {r.isHotInventory ? <Zap size={11} /> : <XCircle size={11} />}
                {r.pNumber} · {r.clusterName}
              </span>
            ))}
          </div>
        )}

        {/* Content Table Component */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.5rem' }}>
          <MarySheetsPreviewTable previewList={previewList} />
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid #1E293B',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.8rem',
            color: '#64748B',
          }}
        >
          <span>Spreadsheet ID: {selectedSheetId}</span>
          <button
            onClick={onClose}
            style={{
              background: '#334155',
              color: '#F8FAFC',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 16px',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
