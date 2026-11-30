/**
 * privacyMasker.fp.ts — Pure Functional Privacy & PII Masking Utilities
 * Enforces zero private data leaks (doorNumber, plotNumber, dewaPremiseNo, landlord phone numbers).
 * @compliance AEG-042 (<350 lines), Pure FP Architecture
 */

export interface SensitivePropertyDetails {
  doorNumber?: string | null;
  plotNumber?: string | null;
  dewaPremiseNo?: string | null;
  landlordPhone?: string | null;
  landlordEmail?: string | null;
  [key: string]: unknown;
}

/**
 * Masks a phone number: keeps country code and last 3 digits, redacts middle.
 * e.g., "+971 50 123 4567" -> "+971 50 *** *567"
 */
export const maskPhoneNumber = (phone?: string | null): string => {
  if (!phone) return '••••••••';
  const clean = phone.trim();
  if (clean.length < 7) return '••••••••';
  return clean.replace(/(\+?\d{2,4})[\s-]?(\d{2})[\s-]?(\d{3,4})[\s-]?(\d{3,4})/, '$1 $2 •••• $4');
};

/**
 * Masks Door / Villa / Apartment unit number.
 */
export const maskDoorNumber = (door?: string | null): string => {
  if (!door) return '•••';
  return 'UNIT-***';
};

/**
 * Masks Plot / Makani number.
 */
export const maskPlotNumber = (plot?: string | null): string => {
  if (!plot) return '•••';
  return 'PLOT-***';
};

/**
 * Masks DEWA premise number.
 */
export const maskDewaNumber = (dewa?: string | null): string => {
  if (!dewa) return '•••••••••';
  return 'DEWA-*******';
};

/**
 * Pure FP transformer that strips or masks all private property fields.
 */
export const sanitizePropertyForShare = <T extends SensitivePropertyDetails>(
  prop: T,
  revealAuthorized = false
): T => {
  if (revealAuthorized) {
    return { ...prop };
  }

  return {
    ...prop,
    doorNumber: prop.doorNumber ? maskDoorNumber(prop.doorNumber) : undefined,
    plotNumber: prop.plotNumber ? maskPlotNumber(prop.plotNumber) : undefined,
    dewaPremiseNo: prop.dewaPremiseNo ? maskDewaNumber(prop.dewaPremiseNo) : undefined,
    landlordPhone: prop.landlordPhone ? maskPhoneNumber(prop.landlordPhone) : undefined,
    landlordEmail: prop.landlordEmail ? '•••••@••••.com' : undefined,
  };
};

/**
 * Generates an executive WhatsApp co-broking listing card text stripped of private details.
 */
export const generateSanitizedWhatsAppCard = (params: {
  pNumber: string;
  cluster: string;
  community: string;
  bedrooms: number | string;
  bathrooms: number | string;
  annualRentAed: number;
  cheques: number;
  sqft?: number;
}): string => {
  const formattedRent = params.annualRentAed.toLocaleString('en-US');
  return (
    `*WHITE CAVES LUXURY LEASING — EXCLUSIVE*\n` +
    `Ref: *${params.pNumber}*\n` +
    `📍 *${params.cluster}, ${params.community}*\n` +
    `🛏️ Beds: *${params.bedrooms}* | 🚿 Baths: *${params.bathrooms}*` +
    (params.sqft ? ` | 📐 SqFt: *${params.sqft.toLocaleString()}*` : '') +
    `\n💰 Rent: *AED ${formattedRent} / Year*\n` +
    `📑 Cheques: *${params.cheques}* Payment(s)\n` +
    `✨ Status: Available for Immediate Viewing\n\n` +
    `_Contact White Caves Client Concierge for Access & Booking._`
  );
};
