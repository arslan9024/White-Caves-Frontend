import { useState, useMemo } from 'react';
import { SAMPLE_AKOYA_UNITS, type AkoyaUnitRow } from './AkoyaGrid.data';

export function useAkoyaGrid() {
  const [units] = useState<AkoyaUnitRow[]>(SAMPLE_AKOYA_UNITS);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<number | null>(null);
  const [isPrivacyMasked, setIsPrivacyMasked] = useState(true);
  const [selectedUnit, setSelectedUnit] = useState<AkoyaUnitRow | null>(null);

  const filteredUnits = useMemo(() => {
    return units.filter(u => {
      const matchesSearch =
        !search ||
        u.pNumber.toLowerCase().includes(search.toLowerCase()) ||
        u.cluster.toLowerCase().includes(search.toLowerCase()) ||
        u.layout.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = selectedStatus === null || u.statusCode === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [units, search, selectedStatus]);

  const togglePrivacy = () => setIsPrivacyMasked(prev => !prev);

  return {
    units: filteredUnits,
    search,
    setSearch,
    selectedStatus,
    setSelectedStatus,
    isPrivacyMasked,
    togglePrivacy,
    selectedUnit,
    setSelectedUnit,
  };
}
