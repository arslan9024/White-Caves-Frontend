import { CONVERSATION_KEYWORDS, CONFIDENCE_WEIGHTS } from './keywords.data';
import type { ConfidenceComponents, ConversationMessage, OwnerIdentification } from './types';

export function hasKeywords(text: string, keywords: string[]): boolean {
  return keywords.some(keyword => text.includes(keyword.toLowerCase()));
}

export function calculateConfidence(components: ConfidenceComponents): number {
  let score = 0;
  if (components.propertyTypeMentioned) score += CONFIDENCE_WEIGHTS.propertyTypeMentioned;
  if (components.availabilityMentioned) score += CONFIDENCE_WEIGHTS.availabilityMentioned;
  if (components.locationMentioned) score += CONFIDENCE_WEIGHTS.locationMentioned;
  if (components.sizeOrRoomsMentioned) score += CONFIDENCE_WEIGHTS.sizeOrRoomsMentioned;
  if (components.priceMentioned) score += CONFIDENCE_WEIGHTS.priceMentioned;
  if (components.ownerIdentified) score += CONFIDENCE_WEIGHTS.ownerIdentified;
  if (components.furnishingMentioned) score += CONFIDENCE_WEIGHTS.furnishingMentioned;
  score += Math.min(components.featuresCount * CONFIDENCE_WEIGHTS.featuresListedCount, 10);
  return Math.min(score, 100);
}

export function extractLocationFromText(text: string): string | null {
  for (const location of CONVERSATION_KEYWORDS.locationKeywords) {
    if (text.includes(location.toLowerCase())) {
      return location.charAt(0).toUpperCase() + location.slice(1);
    }
  }
  return null;
}

export function identifyOwnerFromMessages(
  messages: ConversationMessage[],
  text: string
): OwnerIdentification | null {
  const ownerData: OwnerIdentification = {
    name: null,
    phone: null,
    whatsappNumber: null,
    ownershipType: 'uncertain',
  };

  if (messages && messages.length > 0) {
    const firstMessage = messages[0];
    if (firstMessage.senderName) ownerData.name = firstMessage.senderName;
    if (firstMessage.senderPhone) ownerData.whatsappNumber = firstMessage.senderPhone;
  }

  const phonePattern = /(\+?971\d{9}|0\d{9})/g;
  const phoneMatch = phonePattern.exec(text);
  if (phoneMatch && !ownerData.phone) {
    ownerData.whatsappNumber = phoneMatch[1];
  }

  if (hasKeywords(text, CONVERSATION_KEYWORDS.ownershipIndicators.owner)) {
    ownerData.ownershipType = 'direct_owner';
  } else if (hasKeywords(text, CONVERSATION_KEYWORDS.ownershipIndicators.propertyManager)) {
    ownerData.ownershipType = 'property_manager';
  } else if (hasKeywords(text, CONVERSATION_KEYWORDS.ownershipIndicators.broker)) {
    ownerData.ownershipType = 'broker';
  }

  return ownerData.name || ownerData.phone ? ownerData : null;
}

export function extractFurnishingFromText(text: string): string | null {
  if (hasKeywords(text, CONVERSATION_KEYWORDS.furnishingIndicators.furnished)) return 'furnished';
  if (hasKeywords(text, CONVERSATION_KEYWORDS.furnishingIndicators.semiFurnished)) {
    return 'semi_furnished';
  }
  if (hasKeywords(text, CONVERSATION_KEYWORDS.furnishingIndicators.unfurnished)) {
    return 'unfurnished';
  }
  return null;
}

export function extractFeaturesFromText(text: string): string[] {
  const features: string[] = [];
  for (const feature of CONVERSATION_KEYWORDS.featureKeywords) {
    if (text.includes(feature.toLowerCase())) {
      features.push(feature);
    }
  }
  return features;
}
