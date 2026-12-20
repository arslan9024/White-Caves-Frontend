import React from 'react';
import { Search, Eye, EyeOff, X, Building, ShieldCheck } from 'lucide-react';
import { useAkoyaGrid } from './AkoyaGrid.logic';
import { AKOYA_GRID_STYLES as STYLES } from './AkoyaGrid.style';
import { PROPERTY_STATUS_CODES } from '../../../../shared/contracts/akoyaPmsCodec.fp';

export const AkoyaPMSGridView: React.FC = () => {
  const {
    units,
    search,
    setSearch,
    selectedStatus,
    setSelectedStatus,
    isPrivacyMasked,
    togglePrivacy,
    selectedUnit,
    setSelectedUnit,
  } = useAkoyaGrid();

  return (
    <div style={STYLES.container}>
      {/* Header controls */}
      <div style={STYLES.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Building size={20} color="#E31E24" />
          <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>
            Akoya PMS Grid (DAMAC Hills 2)
          </h2>
          <span
            style={{
              fontSize: '0.75rem',
              backgroundColor: '#1E293B',
              padding: '2px 8px',
              borderRadius: '4px',
              color: '#94A3B8',
            }}
          >
            {units.length} Units
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={STYLES.searchBar}>
            <Search size={16} color="#94A3B8" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Filter by P-Number, Cluster..."
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#FFFFFF',
                fontSize: '0.85rem',
              }}
            />
          </div>

          <button
            onClick={togglePrivacy}
            title={isPrivacyMasked ? 'Reveal Private Data' : 'Mask Private Data (EyeOff)'}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: isPrivacyMasked ? '#1E293B' : '#E31E24',
              color: '#FFFFFF',
              border: '1px solid #334155',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 700,
            }}
          >
            {isPrivacyMasked ? <EyeOff size={15} /> : <Eye size={15} />}
            <span>{isPrivacyMasked ? 'Privacy Mask: ON' : 'Privacy Mask: OFF'}</span>
          </button>
        </div>
      </div>

      {/* Status filter chips */}
      <div
        style={{
          padding: '0.5rem 1.25rem',
          display: 'flex',
          gap: '0.5rem',
          backgroundColor: '#090D16',
          borderBottom: '1px solid #1E293B',
          overflowX: 'auto',
        }}
      >
        <button
          onClick={() => setSelectedStatus(null)}
          style={{
            padding: '3px 10px',
            borderRadius: '999px',
            fontSize: '0.75rem',
            border: 'none',
            backgroundColor: selectedStatus === null ? '#E31E24' : '#1E293B',
            color: '#FFFFFF',
            cursor: 'pointer',
          }}
        >
          All
        </button>
        {Object.values(PROPERTY_STATUS_CODES)
          .filter(s => s.code > 0)
          .map(status => (
            <button
              key={status.code}
              onClick={() => setSelectedStatus(selectedStatus === status.code ? null : status.code)}
              style={{
                padding: '3px 10px',
                borderRadius: '999px',
                fontSize: '0.75rem',
                border: 'none',
                backgroundColor: selectedStatus === status.code ? '#38BDF8' : '#1E293B',
                color: '#FFFFFF',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {status.label}
            </button>
          ))}
      </div>

      {/* Virtualized Table View */}
      <div style={STYLES.tableWrapper}>
        <table style={STYLES.table}>
          <thead>
            <tr>
              <th style={STYLES.th}>P-Number</th>
              <th style={STYLES.th}>Cluster</th>
              <th style={STYLES.th}>Layout</th>
              <th style={STYLES.th}>Beds</th>
              <th style={STYLES.th}>Status</th>
              <th style={STYLES.th}>Rent (AED)</th>
              <th style={STYLES.th}>Door # (Private)</th>
              <th style={STYLES.th}>Owner (Private)</th>
              <th style={STYLES.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {units.map(unit => (
              <tr key={unit.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedUnit(unit)}>
                <td style={{ ...STYLES.td, fontWeight: 700, color: '#38BDF8' }}>{unit.pNumber}</td>
                <td style={STYLES.td}>{unit.cluster}</td>
                <td style={STYLES.td}>{unit.layout}</td>
                <td style={STYLES.td}>{unit.bedrooms} BR</td>
                <td style={STYLES.td}>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      backgroundColor:
                        unit.statusCode === 1 ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                      color: unit.statusCode === 1 ? '#4ADE80' : '#FCA5A5',
                    }}
                  >
                    {unit.statusLabel}
                  </span>
                </td>
                <td style={{ ...STYLES.td, fontWeight: 700 }}>
                  {unit.annualRentAed.toLocaleString()}
                </td>
                <td style={STYLES.td}>{isPrivacyMasked ? '•••• (Hidden)' : unit.doorNumber}</td>
                <td style={STYLES.td}>
                  {isPrivacyMasked ? '•••• (Protected)' : `${unit.ownerName} (${unit.ownerPhone})`}
                </td>
                <td style={STYLES.td}>
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      setSelectedUnit(unit);
                    }}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '6px',
                      backgroundColor: '#1E293B',
                      color: '#FFFFFF',
                      border: '1px solid #334155',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                    }}
                  >
                    360° Drawer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 360° Slide-over Drawer */}
      {selectedUnit && (
        <div style={STYLES.drawerOverlay} onClick={() => setSelectedUnit(null)}>
          <div style={STYLES.drawer} onClick={e => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Building size={18} color="#E31E24" />
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>
                  Unit 360° View: {selectedUnit.pNumber}
                </h3>
              </div>
              <button
                onClick={() => setSelectedUnit(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.85rem' }}
            >
              <div style={{ padding: '0.75rem', borderRadius: '8px', backgroundColor: '#1E293B' }}>
                <div style={{ color: '#94A3B8', fontSize: '0.75rem' }}>Cluster & Community</div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                  {selectedUnit.cluster} (DAMAC Hills 2)
                </div>
              </div>

              <div style={{ padding: '0.75rem', borderRadius: '8px', backgroundColor: '#1E293B' }}>
                <div style={{ color: '#94A3B8', fontSize: '0.75rem' }}>Layout & Specs</div>
                <div style={{ fontWeight: 700 }}>
                  {selectedUnit.layout} · {selectedUnit.bedrooms} Bedrooms · {selectedUnit.areaSqFt}{' '}
                  Sq Ft
                </div>
              </div>

              <div style={{ padding: '0.75rem', borderRadius: '8px', backgroundColor: '#1E293B' }}>
                <div style={{ color: '#94A3B8', fontSize: '0.75rem' }}>Target Annual Rent</div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem', color: '#10B981' }}>
                  {selectedUnit.annualRentAed.toLocaleString()} AED / Year
                </div>
              </div>

              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  backgroundColor: '#131D31',
                  border: '1px solid #1E293B',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    color: '#E31E24',
                    fontWeight: 700,
                    marginBottom: '0.5rem',
                  }}
                >
                  <ShieldCheck size={16} />
                  Private Landlord Dossier (Protected by AEG-043-P)
                </div>
                <div>
                  Door / Villa:{' '}
                  <strong>
                    {isPrivacyMasked
                      ? 'Masked (Turn off Privacy Mask to view)'
                      : selectedUnit.doorNumber}
                  </strong>
                </div>
                <div>
                  Plot Number:{' '}
                  <strong>{isPrivacyMasked ? 'Masked' : selectedUnit.plotNumber}</strong>
                </div>
                <div>
                  Owner Name: <strong>{isPrivacyMasked ? 'Masked' : selectedUnit.ownerName}</strong>
                </div>
                <div>
                  Owner Contact:{' '}
                  <strong>{isPrivacyMasked ? 'Masked' : selectedUnit.ownerPhone}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
