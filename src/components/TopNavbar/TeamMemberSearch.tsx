import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Cpu, Users } from 'lucide-react';
import { searchTeamMembers, type SearchableTeamMember } from './teamMemberSearch.fp';

export interface TeamMemberSearchProps {
  onSelectMember: (member: SearchableTeamMember) => void;
}

export const TeamMemberSearch: React.FC<TeamMemberSearchProps> = ({ onSelectMember }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const results = searchTeamMembers(query, 8);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (member: SearchableTeamMember) => {
    setQuery(member.name);
    setIsOpen(false);
    onSelectMember(member);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
    } else if (event.key === 'Enter' && results.length > 0) {
      event.preventDefault();
      handleSelect(results[0]);
    }
  };

  return (
    <div ref={containerRef} className="relative w-56 sm:w-64" data-testid="navbar-team-search">
      <div className="relative flex items-center">
        <Search
          size={15}
          className="pointer-events-none absolute left-3 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={e => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search team member..."
          aria-label="Search team member"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          data-testid="navbar-team-search-input"
          className="w-full min-h-[40px] pl-9 pr-8 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-red-500 transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            aria-label="Clear team search"
            data-testid="navbar-team-search-clear"
            className="absolute right-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {isOpen && (
        <div
          role="listbox"
          data-testid="navbar-team-search-results"
          className="absolute left-0 top-full mt-2 w-80 max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl p-1.5 z-[1100]"
        >
          {results.length === 0 ? (
            <div className="px-3 py-4 text-center text-xs text-slate-500">
              No team member found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            results.map(member => (
              <button
                key={member.id}
                type="button"
                role="option"
                data-testid={`team-search-result-${member.id}`}
                onClick={() => handleSelect(member)}
                className="w-full flex items-start justify-between gap-2 px-3 py-2 rounded-lg text-left hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    {member.team === 'AEGIS_ENGINEERING' ? (
                      <Cpu size={13} className="shrink-0 text-slate-700" />
                    ) : (
                      <Users size={13} className="shrink-0 text-red-500" />
                    )}
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {member.name}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">{member.roleTitle}</p>
                </div>
                <span
                  className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    member.team === 'AEGIS_ENGINEERING'
                      ? 'bg-slate-100 text-slate-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {member.teamLabel}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
