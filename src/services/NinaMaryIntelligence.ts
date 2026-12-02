/**
 * NinaMaryIntelligence
 * Enhances Nina's chatbot responses with real-time Mary inventory data
 * Enables: "Do you have 2BR villas with pools under 2.5M in Arabian Ranches?"
 */

import PropertyQueryService from './PropertyQueryService.js';
import {
  GENERAL_RESPONSES,
  formatPrice,
  isAboutPrice,
  isAboutSize,
  isAboutAvailability,
  isAboutLocation,
  inferPreferencesFromConversation,
} from './NinaMaryIntelligenceHelpers';
import {
  buildPropertyMatchResponse,
  buildNoMatchResponse,
  buildPropertyFollowUpText,
} from './ninaMaryIntelligence/responseBuilders.helpers';
import type {
  CachedNinaResponse,
  NinaResponse,
  PropertySearchResult,
  QueryFilters,
} from './ninaMaryIntelligence/types';

class NinaMaryIntelligence {
  propertyQueryService: InstanceType<typeof PropertyQueryService>;
  responseCache: Map<string, CachedNinaResponse>;
  cacheExpiry: number;

  constructor() {
    this.propertyQueryService = new PropertyQueryService();
    this.responseCache = new Map();
    this.cacheExpiry = 300000; // 5 minutes
  }

  async generateEnhancedResponse(
    userMessage: string,
    intent: string,
    entities?: unknown,
    _conversationContext: Record<string, unknown> = {}
  ): Promise<NinaResponse> {
    try {
      if (!this.isPropertyInquiry(intent)) {
        return this.generateGeneralResponse(intent, entities);
      }

      const cacheKey = `${userMessage.substring(0, 30)}`;
      const cached = this.responseCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
        return cached.response;
      }

      const searchResult = await this.propertyQueryService.searchPropertiesNaturalLanguage(
        userMessage,
        5
      );

      let response: NinaResponse;
      if (searchResult.success && searchResult.properties.length > 0) {
        response = this.generatePropertyMatchResponse(searchResult, userMessage);
      } else {
        response = this.generateNoMatchResponse(userMessage, searchResult.query_filters);
      }

      this.responseCache.set(cacheKey, { response, timestamp: Date.now() });
      return response;
    } catch (error) {
      return {
        type: 'error',
        text: 'I encountered an issue searching our inventory. Please contact our sales team for assistance.',
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  isPropertyInquiry(intent: string): boolean {
    const propertyIntents = [
      'property_inquiry',
      'viewing_request',
      'price_inquiry',
      'property_details',
      'availability_check',
    ];
    return propertyIntents.includes(intent);
  }

  generatePropertyMatchResponse(
    searchResult: PropertySearchResult,
    _originalQuery?: string
  ): NinaResponse {
    return buildPropertyMatchResponse(searchResult);
  }

  generateNoMatchResponse(query: string, filters: QueryFilters = {}): NinaResponse {
    return buildNoMatchResponse(query, filters);
  }

  generateGeneralResponse(intent: string, _entities?: unknown): NinaResponse {
    return {
      type: 'text',
      text: (GENERAL_RESPONSES as Record<string, string>)[intent] || GENERAL_RESPONSES.default,
      intent,
    };
  }

  formatPrice(price: number): string {
    return formatPrice(price);
  }

  async handlePropertyFollowUp(propertyId: string, question: string): Promise<NinaResponse> {
    try {
      const property = await this.propertyQueryService.getPropertyDetails(propertyId);
      if (!property.success) {
        return {
          type: 'error',
          text: 'Unable to retrieve property details. Please try again.',
        };
      }

      const prop = property.property as Record<string, any>;
      return {
        type: 'property_detail',
        text: buildPropertyFollowUpText(prop, question),
        propertyId,
        property: prop,
      };
    } catch {
      return {
        type: 'error',
        text: 'I encountered an issue retrieving those details. Please ask our agent for help.',
      };
    }
  }

  isAboutPrice(question: string): boolean {
    return isAboutPrice(question);
  }

  isAboutSize(question: string): boolean {
    return isAboutSize(question);
  }

  isAboutAvailability(question: string): boolean {
    return isAboutAvailability(question);
  }

  isAboutLocation(question: string): boolean {
    return isAboutLocation(question);
  }

  async getConversationBasedRecommendations(
    conversationHistory: Array<{ text?: string; content?: string }>
  ) {
    try {
      const preferences = this.inferPreferencesFromConversation(conversationHistory);
      const result = await this.propertyQueryService.queryProperties(preferences);

      if (result.success && result.data && result.data.length > 0) {
        return {
          success: true,
          recommendations: result.data,
          basis: preferences,
          message: 'Based on our conversation, I think you might like these properties:',
        };
      }

      return {
        success: false,
        message:
          'No properties found matching your preferences. Would you like to adjust your criteria?',
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  inferPreferencesFromConversation(messages: Array<{ text?: string; content?: string }>) {
    return inferPreferencesFromConversation(messages, (str: string) =>
      this.propertyQueryService.parsePrice(str)
    );
  }

  clearOldCacheEntries(): void {
    const now = Date.now();
    for (const [key, value] of this.responseCache.entries()) {
      if (now - value.timestamp > this.cacheExpiry) {
        this.responseCache.delete(key);
      }
    }
  }
}

export default NinaMaryIntelligence;
