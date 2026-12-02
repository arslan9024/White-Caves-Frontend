/**
 * ConversationAnalyzer Service
 * Analyzes WhatsApp conversations for property opportunities
 * Extracts entities, calculates confidence scores, and identifies property owners
 */

import { CONVERSATION_KEYWORDS, CONFIDENCE_WEIGHTS } from './conversationAnalyzer/keywords.data';
import {
  extractSizeFromText,
  extractPriceFromText,
  extractNamedEntities,
  buildAutoReply,
  buildQuickReplies,
} from './conversationAnalyzer/extractors';
import {
  hasKeywords,
  calculateConfidence,
  extractLocationFromText,
  identifyOwnerFromMessages,
  extractFurnishingFromText,
  extractFeaturesFromText,
} from './conversationAnalyzer/ownerAndProperty.helpers';
import type {
  ConfidenceComponents,
  ConversationAnalysis,
  ConversationMessage,
  ExtractedProperty,
} from './conversationAnalyzer/types';

class ConversationAnalyzer {
  keywords = CONVERSATION_KEYWORDS;
  confidenceWeights = CONFIDENCE_WEIGHTS;

  analyzeConversation(messages: ConversationMessage[]): ConversationAnalysis {
    if (!Array.isArray(messages) || messages.length === 0) {
      return { properties: [], overallConfidence: 0, reasoning: 'No messages provided' };
    }

    const analysis: ConversationAnalysis = {
      properties: [],
      overallConfidence: 0,
      ownerIdentification: null,
      extractedEntities: [],
      reasoning: '',
    };

    let currentProperty: ExtractedProperty | null = null;
    const confidenceComponents: ConfidenceComponents = {
      propertyTypeMentioned: false,
      availabilityMentioned: false,
      locationMentioned: false,
      sizeOrRoomsMentioned: false,
      priceMentioned: false,
      ownerIdentified: false,
      furnishingMentioned: false,
      featuresCount: 0,
    };

    const fullConversation = messages
      .map(m => m.content || m.text || '')
      .join(' ')
      .toLowerCase();

    for (const [type, keywords] of Object.entries(this.keywords.propertyTypes)) {
      if (this.hasKeywords(fullConversation, keywords)) {
        currentProperty = { type, confidence: 0, extractedData: {} };
        confidenceComponents.propertyTypeMentioned = true;
        break;
      }
    }

    if (!currentProperty) {
      return {
        properties: [],
        overallConfidence: 0,
        reasoning: 'No property type keywords detected',
      };
    }

    let availabilityType: string | null = null;
    if (this.hasKeywords(fullConversation, this.keywords.availability.forRent)) {
      availabilityType = 'for_rent';
      confidenceComponents.availabilityMentioned = true;
    }
    if (this.hasKeywords(fullConversation, this.keywords.availability.forSale)) {
      availabilityType = availabilityType ? 'for_both' : 'for_sale';
      confidenceComponents.availabilityMentioned = true;
    }
    if (availabilityType) {
      currentProperty.extractedData.availability = availabilityType;
    }

    const location = this.extractLocation(fullConversation);
    if (location) {
      currentProperty.extractedData.location = location;
      confidenceComponents.locationMentioned = true;
    }

    const sizeData = this.extractSize(fullConversation);
    if (sizeData) {
      currentProperty.extractedData.size = sizeData;
      confidenceComponents.sizeOrRoomsMentioned = true;
    }

    const priceData = this.extractPrice(fullConversation);
    if (priceData) {
      currentProperty.extractedData.price = priceData;
      confidenceComponents.priceMentioned = true;
    }

    const ownerData = this.identifyOwner(messages, fullConversation);
    if (ownerData) {
      currentProperty.extractedData.owner = ownerData;
      analysis.ownerIdentification = ownerData;
      confidenceComponents.ownerIdentified = true;
    }

    const furnishing = this.extractFurnishing(fullConversation);
    if (furnishing) {
      currentProperty.extractedData.furnishing = furnishing;
      confidenceComponents.furnishingMentioned = true;
    }

    const features = this.extractFeatures(fullConversation);
    if (features.length > 0) {
      currentProperty.extractedData.features = features;
      confidenceComponents.featuresCount = features.length;
    }

    currentProperty.confidence = this.calculateConfidence(confidenceComponents);
    currentProperty.confidenceComponents = confidenceComponents;

    analysis.properties.push(currentProperty);
    analysis.overallConfidence = currentProperty.confidence;
    analysis.extractedEntities = this.extractEntities(messages);

    return analysis;
  }

  calculateConfidence(components: ConfidenceComponents): number {
    return calculateConfidence(components);
  }

  hasKeywords(text: string, keywords: string[]): boolean {
    return hasKeywords(text, keywords);
  }

  extractLocation(text: string): string | null {
    return extractLocationFromText(text);
  }

  extractSize(text: string) {
    return extractSizeFromText(text);
  }

  extractPrice(text: string) {
    return extractPriceFromText(text);
  }

  identifyOwner(messages: ConversationMessage[], text: string) {
    return identifyOwnerFromMessages(messages, text);
  }

  extractFurnishing(text: string): string | null {
    return extractFurnishingFromText(text);
  }

  extractFeatures(text: string): string[] {
    return extractFeaturesFromText(text);
  }

  extractEntities(messages: ConversationMessage[]) {
    return extractNamedEntities(messages);
  }

  generateAutoReply(analysis: ConversationAnalysis) {
    return buildAutoReply(analysis);
  }

  generateQuickReplies(analysis: ConversationAnalysis) {
    return buildQuickReplies(analysis);
  }
}

export default ConversationAnalyzer;
export { ConversationAnalyzer };
export const conversationAnalyzer = new ConversationAnalyzer();
