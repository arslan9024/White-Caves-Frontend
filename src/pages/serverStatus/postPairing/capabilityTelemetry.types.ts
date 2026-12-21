export interface WhatsAppCapabilityTelemetryProps {
  readonly wwebVersion: string | null;
  readonly threeWayVerified: boolean;
  readonly ackLevel?: 'PENDING' | 'ACK_SERVER' | 'ACK_DEVICE' | 'ACK_READ';
  readonly businessLabels?: readonly string[];
  readonly pollReady?: boolean;
  readonly locationPinReady?: boolean;
}
