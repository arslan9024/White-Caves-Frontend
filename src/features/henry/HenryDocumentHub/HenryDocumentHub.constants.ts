/**
 * @file src/features/henry/HenryDocumentHub/HenryDocumentHub.constants.ts
 * @description Canonical API endpoints and timeout constants for Henry Document Hub workflows.
 * @governance AEG-042 (< 350 lines), AEG-058 (Zero Hardcoded Values)
 */

export const HENRY_OCR_EMIRATES_ID_ENDPOINT = '/api/henry/ocr/emirates-id' as const;
export const HENRY_RECORDS_ENDPOINT = '/api/henry/records' as const;
export const HENRY_COMPLIANCE_CHECK_ENDPOINT = '/api/henry/compliance/check' as const;
export const HENRY_AI_EXTRACT_ENDPOINT = '/api/henry/ai/extract' as const;

export const HENRY_COMPLIANCE_CHECK_TIMEOUT_MS = 60_000;

export function henryRecordEndpoint(id: string): string {
  return `${HENRY_RECORDS_ENDPOINT}/${id}`;
}

export function henryRecordSignEndpoint(id: string): string {
  return `${HENRY_RECORDS_ENDPOINT}/${id}/sign`;
}
