import { describe, expect, it } from 'vitest';
import {
  canRevealSensitiveUnitFields,
  maskSensitiveValue,
} from './PrivacyMask/PrivacyRevealEye.fp';
import {
  formatTakeoverCountdown,
  isThreadIsolatedFromLinda,
} from './LindaWhatsAppCRM/LindaCommandCenter.logic';
import { approveFormIForLead, CO_BROKING_SUPERVISOR } from './CoBrokingA2A/CoBrokingA2AHub.logic';
import {
  isContactEligibleForCampaign,
  isWithinDubaiQuietHours,
  PORTAL_XML_SUPERVISOR,
} from './Campaigns/CampaignsHub.logic';
import { getNinaRingClass, NINA_QUICK_ACTIONS } from './Nina/NinaDock.logic';

describe('Sprint 3 Fixes 101-199 Core Invariants', () => {
  it('enforces AEG-043-P authorized-only privacy reveal', () => {
    expect(canRevealSensitiveUnitFields('GUEST', false)).toBe(false);
    expect(canRevealSensitiveUnitFields('MD')).toBe(true);
    expect(maskSensitiveValue('V-104', false)).toBe('V•••4');
    expect(maskSensitiveValue('V-104', true)).toBe('V-104');
  });

  it('isolates Imran campaign from Linda auto-reply and formats takeover timer', () => {
    expect(
      isThreadIsolatedFromLinda({
        id: '1',
        contactName: 'Test',
        phone: '+971500000000',
        lang: 'EN',
        slaWaitMinutes: 2,
        campaignTag: 'imran-campaign',
        takeoverActive: false,
        takeoverRemainingSec: 0,
        lastMessage: 'Hi',
      })
    ).toBe(true);
    expect(formatTakeoverCountdown(1800)).toBe('30:00');
  });

  it('tracks separate A2A Co-Broking AI supervisor and Form I approval', () => {
    expect(CO_BROKING_SUPERVISOR.seatCode).toBe('SUP-04-2-01-3');
    const approved = approveFormIForLead({
      id: 'd2-1',
      agentD2Name: 'Agent X',
      agencyName: 'Dubai Brokers',
      intent: 'AGENT_NEEDS_UNIT',
      cluster: 'Vardon',
      bedrooms: 3,
      budgetAed: 110000,
      formIDrafted: false,
      formIApproved: false,
    });
    expect(approved.formIApproved).toBe(true);
  });

  it('enforces Dubai quiet hours, 72h DNC guard, and separate Portal XML Supervisor', () => {
    expect(isWithinDubaiQuietHours(10)).toBe(true);
    expect(isWithinDubaiQuietHours(22)).toBe(false);
    expect(isContactEligibleForCampaign(true, 72)).toBe(true);
    expect(isContactEligibleForCampaign(true, 24)).toBe(false);
    expect(PORTAL_XML_SUPERVISOR.seatCode).toBe('SUP-06-1-02-1');
  });

  it('configures Nina state rings and confirmation-gated write actions', () => {
    expect(getNinaRingClass('Listening')).toContain('animate-pulse');
    const campaignAction = NINA_QUICK_ACTIONS.find(a => a.id === 'campaigns');
    expect(campaignAction?.requiresConfirmation).toBe(true);
  });
});
