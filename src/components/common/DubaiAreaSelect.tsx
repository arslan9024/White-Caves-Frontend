import React, { useState } from 'react';
import { Flag, Globe, MapPin } from 'lucide-react';
import { useDubaiAreas } from './useDubaiAreas';

export interface DubaiAreaSelectProps {
  value: string;
  onChange: (areaId: string) => void;
  countrySlug?: string;
  onCountryChange?: (countrySlug: string) => void;
  emirateSlug?: string;
  onEmirateChange?: (emirateSlug: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export const DubaiAreaSelect: React.FC<DubaiAreaSelectProps> = ({
  value,
  onChange,
  countrySlug: controlledCountry,
  onCountryChange,
  emirateSlug: controlledEmirate,
  onEmirateChange,
  placeholder = 'All Areas',
  className = '',
  disabled = false,
}) => {
  const [internalCountry, setInternalCountry] = useState('united-arab-emirates');
  const [internalEmirate, setInternalEmirate] = useState('dubai');
  const activeCountry = controlledCountry ?? internalCountry;
  const activeEmirate = controlledEmirate ?? internalEmirate;

  const { countries, emirates, areas, loading } = useDubaiAreas(activeCountry, activeEmirate);

  const handleCountryChange = (nextCountry: string) => {
    if (onCountryChange) {
      onCountryChange(nextCountry);
    } else {
      setInternalCountry(nextCountry);
    }
    if (onEmirateChange) {
      onEmirateChange('');
    } else {
      setInternalEmirate('');
    }
    onChange('');
  };

  const handleEmirateChange = (nextSlug: string) => {
    if (onEmirateChange) {
      onEmirateChange(nextSlug);
    } else {
      setInternalEmirate(nextSlug);
    }
    onChange('');
  };

  const priorityAreas = areas.filter(a => a.isPriority);
  const otherAreas = areas.filter(a => !a.isPriority);

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <div className="relative inline-flex min-w-[160px] items-center">
        <Flag className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
        <select
          aria-label="Select Country"
          value={activeCountry}
          disabled={disabled}
          onChange={e => handleCountryChange(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-7 text-sm text-slate-900 shadow-sm transition focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 disabled:opacity-60"
        >
          {countries.length === 0 ? (
            <option value="united-arab-emirates">United Arab Emirates</option>
          ) : (
            countries.map(c => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))
          )}
        </select>
      </div>

      <div className="relative inline-flex min-w-[140px] items-center">
        <Globe className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
        <select
          aria-label="Select Emirate"
          value={activeEmirate}
          disabled={disabled}
          onChange={e => handleEmirateChange(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-7 text-sm text-slate-900 shadow-sm transition focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 disabled:opacity-60"
        >
          {emirates.length === 0 ? (
            <option value="dubai">Dubai</option>
          ) : (
            emirates.map(em => (
              <option key={em.id} value={em.slug}>
                {em.name}
              </option>
            ))
          )}
        </select>
      </div>

      <div className="relative inline-flex min-w-[200px] flex-1 items-center">
        <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
        <select
          aria-label="Select Area"
          value={value}
          disabled={disabled || loading}
          onChange={e => onChange(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 shadow-sm transition focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 disabled:opacity-60"
        >
          <option value="">{loading ? 'Loading areas...' : placeholder}</option>
          {priorityAreas.length > 0 && (
            <optgroup label="Core Focus Areas">
              {priorityAreas.map(area => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </optgroup>
          )}
          {otherAreas.length > 0 && (
            <optgroup label="All Communities">
              {otherAreas.map(area => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </div>
    </div>
  );
};
