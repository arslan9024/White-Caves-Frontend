export interface ConversationMessage {
  content?: string;
  text?: string;
  senderName?: string;
  senderPhone?: string;
}

export interface OwnerIdentification {
  name: string | null;
  phone: string | null;
  whatsappNumber: string | null;
  ownershipType: string;
}

export interface ConfidenceComponents {
  propertyTypeMentioned: boolean;
  availabilityMentioned: boolean;
  locationMentioned: boolean;
  sizeOrRoomsMentioned: boolean;
  priceMentioned: boolean;
  ownerIdentified: boolean;
  furnishingMentioned: boolean;
  featuresCount: number;
}

export interface ExtractedProperty {
  type: string;
  confidence: number;
  extractedData: Record<string, unknown>;
  confidenceComponents?: ConfidenceComponents;
}

export interface ConversationAnalysis {
  properties: ExtractedProperty[];
  overallConfidence: number;
  ownerIdentification?: OwnerIdentification | null;
  extractedEntities?: unknown[];
  reasoning: string;
}
