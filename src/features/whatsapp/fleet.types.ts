// src/features/whatsapp/fleet.types.ts
/**
 * Canonical types for WhatsApp Fleet UI, hooks, and state machines (AEG-042).
 */
export interface FleetRecoveryDiagnosticError {
  sessionId: string;
  maskedPhone: string;
  errorCode: string;
  message: string;
  timestamp: string;
}

export interface FleetRecoverySocketPayload {
  sessionId?: string;
  phoneDigits?: string;
  maskedPhone?: string;
  code?: string;
  errorCode?: string;
  message?: string;
  errorDetail?: string;
  timestamp?: string;
  status?: string;
  deviceLinked?: boolean;
}
