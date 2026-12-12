// src/utils/inbox3AckTicks.fp.ts
// Pure FP mapper from whatsapp-web.js message_ack (0..3) to optimistic UI tick state.

export type AckTickStatus = 'pending' | 'sent' | 'delivered' | 'read';

export function mapMessageAckToTick(ack: number | null | undefined): AckTickStatus {
  if (ack === 3) return 'read';
  if (ack === 2) return 'delivered';
  if (ack === 1) return 'sent';
  return 'pending';
}
