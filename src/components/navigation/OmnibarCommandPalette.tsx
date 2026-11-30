import React, { useState, useEffect, useRef } from 'react';
import { Search, Building, User, FileText, ArrowRight, CornerDownLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface OmnibarCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface QuickResult {
  id: string;
  type: 'PROPERTY' | 'LEAD' | 'CONTRACT' | 'NAVIGATION';
  title: string;
  subtitle: string;
  path: string;
}

const MOCK_INDEX: QuickResult[] = [
  {
    id: '1',
    type: 'PROPERTY',
    title: 'P-10101 (Albizia Villa 3BR)',
    subtitle: 'DAMAC Hills 2 · Available for Rent · 110,000 AED',
    path: '/properties',
  },
  {
    id: '2',
    type: 'PROPERTY',
    title: 'P-10604 (Basswood Townhouse 3BR)',
    subtitle: 'DAMAC Hills 2 · Vacant · 105,000 AED',
    path: '/properties',
  },
  {
    id: '3',
    type: 'PROPERTY',
    title: 'P-11102 (Mimosa 3BR)',
    subtitle: 'DAMAC Hills 2 · Looks Vacant · 95,000 AED',
    path: '/properties',
  },
  {
    id: '4',
    type: 'LEAD',
    title: 'Ahmed Al-Maktoum (+971 50 123 4567)',
    subtitle: 'Looking for 3BR Villa in Aster / Damac Hills 2',
    path: '/leads',
  },
  {
    id: '5',
    type: 'LEAD',
    title: 'Sarah Jenkins (+971 52 987 6543)',
    subtitle: 'Inquiry via Web · Budget: 120k · 4 Cheques',
    path: '/leads',
  },
  {
    id: '6',
    type: 'CONTRACT',
    title: 'Ejari Renewal (D2-RR-M-2024)',
    subtitle: 'Tenant: Marcus Vance · 90-day window active',
    path: '/deals',
  },
  {
    id: '7',
    type: 'NAVIGATION',
    title: 'Jump to Akoya PMS Grid',
    subtitle: 'Browse 10,000+ DAMAC Hills 2 units with EyeOff privacy',
    path: '/inventory',
  },
  {
    id: '8',
    type: 'NAVIGATION',
    title: 'Jump to Linda & Nina Co-Broking Inbox',
    subtitle: 'Live WhatsApp chats & A2A co-broking intent triage',
    path: '/linda',
  },
];

export const OmnibarCommandPalette: React.FC<OmnibarCommandPaletteProps> = ({
  isOpen,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filteredResults = MOCK_INDEX.filter(item => {
    if (!query) return true;
    const q = query.toLowerCase();
    return item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
  });

  const handleSelect = (item: QuickResult) => {
    navigate(item.path);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < filteredResults.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredResults[selectedIndex]) {
        handleSelect(filteredResults[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 999999,
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '12vh',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '640px',
          backgroundColor: '#0F172A',
          border: '1px solid #1E293B',
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '1rem 1.25rem',
            borderBottom: '1px solid #1E293B',
            gap: '0.75rem',
          }}
        >
          <Search size={20} color="#94A3B8" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command, P-number (e.g. P-10101), lead name, or cluster..."
            style={{
              flex: 1,
              backgroundColor: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#FFFFFF',
              fontSize: '1rem',
            }}
          />
          <kbd
            style={{
              backgroundColor: '#1E293B',
              padding: '2px 6px',
              borderRadius: '4px',
              color: '#94A3B8',
              fontSize: '0.75rem',
              border: '1px solid #334155',
            }}
          >
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '0.5rem' }}>
          {filteredResults.length === 0 ? (
            <div
              style={{ padding: '2rem', textAlign: 'center', color: '#64748B', fontSize: '0.9rem' }}
            >
              No matches found for "{query}". Try a P-Number or cluster name.
            </div>
          ) : (
            filteredResults.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.85rem',
                    padding: '0.75rem 1rem',
                    borderRadius: '10px',
                    backgroundColor: isSelected ? '#1E293B' : 'transparent',
                    cursor: 'pointer',
                    transition: 'background 0.15s ease',
                  }}
                >
                  <div
                    style={{
                      padding: '6px',
                      borderRadius: '8px',
                      backgroundColor: isSelected ? '#EF4444' : '#334155',
                      color: '#FFFFFF',
                    }}
                  >
                    {item.type === 'PROPERTY' && <Building size={16} />}
                    {item.type === 'LEAD' && <User size={16} />}
                    {item.type === 'CONTRACT' && <FileText size={16} />}
                    {item.type === 'NAVIGATION' && <ArrowRight size={16} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#F8FAFC' }}>
                      {item.title}
                    </div>
                    <div
                      style={{
                        fontSize: '0.78rem',
                        color: '#94A3B8',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.subtitle}
                    </div>
                  </div>
                  {isSelected && <CornerDownLeft size={16} color="#94A3B8" />}
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div
          style={{
            padding: '0.6rem 1.25rem',
            backgroundColor: '#090D16',
            borderTop: '1px solid #1E293B',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.75rem',
            color: '#64748B',
          }}
        >
          <span>
            Use <strong>↑</strong> <strong>↓</strong> to navigate, <strong>Enter</strong> to select
          </span>
          <span>White Caves Sovereign Omnibar</span>
        </div>
      </div>
    </div>
  );
};
