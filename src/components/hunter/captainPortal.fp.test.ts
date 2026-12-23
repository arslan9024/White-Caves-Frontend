import { describe, expect, it } from 'vitest';
import { INITIAL_CAPTAIN_LOOKUP_FORM } from './captainPortal.constants';
import {
  createLeadFromOwner,
  filterInventoryByPurpose,
  hasLookupCriteria,
  syncInventoryFromLead,
} from './captainPortal.fp';
import type { CaptainOwnerDetails } from './captainPortal.types';

const SAMPLE_OWNER: CaptainOwnerDetails = {
  propertyId: 'prop-dh2-101',
  area: 'Damac Hills 2',
  cluster: 'Camelia',
  unitNumber: 'V-104',
  dewaPremiseNumber: '123456789',
  municipalityNumber: 'MUN-991',
  registrationNumber: 'REG-552',
  ownerName: 'Tariq Al Mansoor',
  ownerMobile: '+971501234567',
  ownerEmail: 'tariq@example.com',
};

describe('captainPortal.fp', () => {
  it('validates lookup criteria requires at least one identifier', () => {
    expect(hasLookupCriteria(INITIAL_CAPTAIN_LOOKUP_FORM)).toBe(false);
    expect(hasLookupCriteria({ ...INITIAL_CAPTAIN_LOOKUP_FORM, cluster: 'Camelia' })).toBe(true);
  });

  it('claims an owner as a NEW lead assigned to Mr. Jerry', () => {
    const lead = createLeadFromOwner(SAMPLE_OWNER, 'Mr. Jerry');
    expect(lead.assignedTo).toBe('Mr. Jerry');
    expect(lead.status).toBe('NEW');
    expect(lead.area).toBe('Damac Hills 2');
  });

  it('moves lead into Rent or Sale inventory when status is updated', () => {
    const lead = createLeadFromOwner(SAMPLE_OWNER, 'Mr. Jerry');
    const rentInv = syncInventoryFromLead({ ...lead, status: 'AVAILABLE_FOR_RENT' }, []);
    expect(filterInventoryByPurpose(rentInv, 'RENT')).toHaveLength(1);
    expect(filterInventoryByPurpose(rentInv, 'SALE')).toHaveLength(0);

    const saleInv = syncInventoryFromLead({ ...lead, status: 'AVAILABLE_FOR_SALE' }, rentInv);
    expect(filterInventoryByPurpose(saleInv, 'RENT')).toHaveLength(0);
    expect(filterInventoryByPurpose(saleInv, 'SALE')).toHaveLength(1);
  });
});
