/**
 * Phone Number Normalizer Utility
 * Handles standardization of phone numbers across different formats
 * Normalizes to international format: +971XXXXXXXXX
 */

import { toE164, toInternationalDisplay } from '../../shared/phone/phoneNormalizer.fp';

/**
 * Normalize a phone number to international format (+971XXXXXXXXX)
 * Delegates to canonical shared/phone/phoneNormalizer.fp.ts.
 */
export function normalizePhoneNumber(phone: string): string | null {
  if (!phone || typeof phone !== 'string') {
    return null;
  }
  return toE164(phone);
}

/**
 * Validate a phone number (accepts various formats)
 * @param {string} phone - Phone number to validate
 * @returns {boolean} - True if valid, false otherwise
 */
export function validatePhoneNumber(phone: string) {
  if (!phone || typeof phone !== 'string') {
    return false;
  }

  const normalized = normalizePhoneNumber(phone);
  return normalized !== null;
}

/**
 * Check if two phone numbers represent the same contact
 * Normalizes both and compares
 * @param {string} phone1 - First phone number
 * @param {string} phone2 - Second phone number
 * @returns {boolean} - True if they represent the same phone number
 */
export function phoneNumbersMatch(phone1: string, phone2: string) {
  const normalized1 = normalizePhoneNumber(phone1);
  const normalized2 = normalizePhoneNumber(phone2);

  if (!normalized1 || !normalized2) {
    return false;
  }

  return normalized1 === normalized2;
}

/**
 * Extract phone numbers from text and normalize them
 * @param {string} text - Text containing phone numbers
 * @returns {string[]} - Array of normalized phone numbers (duplicates removed)
 */
export function extractAndNormalizePhones(text: string) {
  if (!text || typeof text !== 'string') {
    return [];
  }

  // Match various phone formats
  const patterns = [
    /\+971[0-9]{9}/g, // +971 format
    /00971[0-9]{9}/g, // 00971 format
    /0[5,4,2,3,6,7,9][0-9]{7}/g, // 0X format (UAE)
    /\+[1-9][0-9]{1,14}/g, // Generic international
  ];

  const phones = new Set();

  for (const pattern of patterns) {
    const matches = text.match(pattern);
    if (matches) {
      for (const phone of matches) {
        const normalized = normalizePhoneNumber(phone);
        if (normalized) {
          phones.add(normalized);
        }
      }
    }
  }

  return Array.from(phones);
}

/**
 * Format a phone number for display
 * @param {string} phone - Normalized phone number
 * @returns {string} - Formatted phone number for display
 *
 * @example
 * formatPhoneForDisplay('+971501234567') // Returns '+971 50 123 4567'
 */
export function formatPhoneForDisplay(phone: string) {
  if (!phone) return '';
  return toInternationalDisplay(phone);
}

/**
 * Get the country code from a normalized phone number
 * @param {string} phone - Normalized phone number
 * @returns {string|null} - Country code or null
 */
export function getCountryCode(phone: string) {
  if (!phone || !phone.startsWith('+')) return null;

  const match = phone.match(/^\+(\d{1,3})/);
  return match ? match[1] : null;
}

/**
 * Convert to local format (for display in UAE context)
 * @param {string} phone - Phone number in any format
 * @returns {string|null} - Local format (05XXXXXXXX) or null if invalid
 */
export function toLocalFormat(phone: string) {
  const normalized = normalizePhoneNumber(phone);
  if (!normalized || !normalized.startsWith('+971')) {
    return null;
  }

  // Remove +971 and prepend 0
  return '0' + normalized.substring(4);
}

export default {
  normalizePhoneNumber,
  validatePhoneNumber,
  phoneNumbersMatch,
  extractAndNormalizePhones,
  formatPhoneForDisplay,
  getCountryCode,
  toLocalFormat,
};
