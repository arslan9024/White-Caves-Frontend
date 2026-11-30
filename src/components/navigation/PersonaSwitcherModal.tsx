import React from 'react';
import { ShieldCheck, UserCheck, Check, Sparkles } from 'lucide-react';
import { useUserRole } from '../../hooks/useUserRole';

interface PersonaSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PersonaSwitcherModal: React.FC<PersonaSwitcherModalProps> = ({ isOpen, onClose }) => {
  const { activeRole, isManagingDirector, switchRole } = useUserRole();

  if (!isOpen) return null;

  const handleSelectRole = (role: string) => {
    switchRole(role);
    onClose();
  };

  const isMdActive = isManagingDirector || activeRole.toLowerCase().includes('md');
  const isAgentActive =
    !isMdActive &&
    (activeRole.toLowerCase().includes('agent') || activeRole.toLowerCase().includes('leasing'));

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          backgroundColor: '#0F172A',
          border: '1px solid #1E293B',
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          padding: '1.75rem',
          color: '#F8FAFC',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}
        >
          <Sparkles size={20} color="#EF4444" />
          <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>
            Executive Persona Switcher
          </h3>
        </div>
        <p
          style={{ margin: '0 0 1.5rem', fontSize: '0.875rem', color: '#94A3B8', lineHeight: 1.5 }}
        >
          Logged in as <strong>Founder Arslan Malik</strong>. Select which operational hat you wish
          to wear across the ecosystem:
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Managing Director Hat */}
          <div
            onClick={() => handleSelectRole('managing_director')}
            style={{
              padding: '1.25rem',
              borderRadius: '12px',
              border: isMdActive ? '2px solid #EF4444' : '1px solid #334155',
              backgroundColor: isMdActive ? 'rgba(239, 68, 68, 0.08)' : '#1E293B',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '1rem',
              transition: 'all 0.2s ease',
            }}
          >
            <div
              style={{
                padding: '0.6rem',
                borderRadius: '10px',
                backgroundColor: isMdActive ? '#EF4444' : '#334155',
                color: '#FFFFFF',
              }}
            >
              <ShieldCheck size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <span style={{ fontWeight: 800, fontSize: '1rem', color: '#FFFFFF' }}>
                  Managing Director (MD-01)
                </span>
                {isMdActive && <Check size={18} color="#EF4444" />}
              </div>
              <p
                style={{
                  margin: '0.35rem 0 0',
                  fontSize: '0.8rem',
                  color: '#94A3B8',
                  lineHeight: 1.4,
                }}
              >
                Apex Command Center: 1-12-108 tower oversight, AI Zoe delegation, corporate
                treasury, VAT governance, and global analytics.
              </p>
            </div>
          </div>

          {/* Leasing Agent Hat */}
          <div
            onClick={() => handleSelectRole('leasing_agent')}
            style={{
              padding: '1.25rem',
              borderRadius: '12px',
              border: isAgentActive ? '2px solid #38BDF8' : '1px solid #334155',
              backgroundColor: isAgentActive ? 'rgba(56, 189, 248, 0.08)' : '#1E293B',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '1rem',
              transition: 'all 0.2s ease',
            }}
          >
            <div
              style={{
                padding: '0.6rem',
                borderRadius: '10px',
                backgroundColor: isAgentActive ? '#0284C7' : '#334155',
                color: '#FFFFFF',
              }}
            >
              <UserCheck size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <span style={{ fontWeight: 800, fontSize: '1rem', color: '#FFFFFF' }}>
                  Senior Leasing Agent (Closed Deals View)
                </span>
                {isAgentActive && <Check size={18} color="#38BDF8" />}
              </div>
              <p
                style={{
                  margin: '0.35rem 0 0',
                  fontSize: '0.8rem',
                  color: '#94A3B8',
                  lineHeight: 1.4,
                }}
              >
                Field & Deal Ops: 100+ closed DAMAC Hills 2 rental contracts, Henry document
                extractor, commission splits, and client follow-ups.
              </p>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              padding: '0.6rem 1.2rem',
              borderRadius: '8px',
              border: '1px solid #475569',
              backgroundColor: 'transparent',
              color: '#94A3B8',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
