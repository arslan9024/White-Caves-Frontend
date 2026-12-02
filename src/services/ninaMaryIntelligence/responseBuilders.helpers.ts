import {
  formatPrice,
  isAboutPrice,
  isAboutSize,
  isAboutAvailability,
  isAboutLocation,
} from '../NinaMaryIntelligenceHelpers';
import type { NinaResponse, PropertySearchResult, QueryFilters } from './types';

export function buildPropertyMatchResponse(searchResult: PropertySearchResult): NinaResponse {
  const { properties, count } = searchResult;

  let responseText = `Great! I found ${count} matching propert${count === 1 ? 'y' : 'ies'}:\n\n`;

  properties.forEach((prop, index) => {
    responseText += `${index + 1}. ${prop.description}\n`;
    if (prop.features && prop.features.length > 0) {
      responseText += `   Features: ${prop.features.join(', ')}\n`;
    }
    responseText += `   📍 ${prop.area}\n`;
  });

  responseText += `\nWould you like more details about any of these properties, or would you like to schedule a viewing? 🏠`;

  return {
    type: 'property_list',
    text: responseText,
    properties: properties.map(p => ({
      id: p.id,
      description: p.description,
      area: p.area,
      type: p.type,
      image: p.images?.[0],
    })),
    actionButtons: [
      { text: 'More Details', value: 'more_details' },
      { text: 'Schedule Viewing', value: 'schedule_viewing' },
      { text: 'New Search', value: 'new_search' },
    ],
  };
}

export function buildNoMatchResponse(query: string, filters: QueryFilters = {}): NinaResponse {
  let responseText = `I couldn't find properties matching exactly "${query}", but let me try some alternatives:\n\n`;

  responseText += `Here are some options:\n`;
  responseText += `• Would you be interested in a ${filters.minRooms || '1'}-${filters.maxRooms || '5'}BR property?\n`;

  if (filters.area) {
    responseText += `• Looking specifically for ${filters.area}, or open to other communities?\n`;
  }

  if (filters.maxPrice) {
    responseText += `• Your budget is ${formatPrice(filters.maxPrice)} - would a slightly higher price work?\n`;
  }

  responseText += `\nLet me know your preferences, and I can show you available options! 😊`;

  return {
    type: 'no_match_suggestions',
    text: responseText,
    suggestedFilters: filters,
    actionButtons: [
      { text: 'Adjust Budget', value: 'adjust_budget' },
      { text: 'Different Location', value: 'change_location' },
      { text: 'Any Property Type', value: 'flexible_type' },
      { text: 'Speak with Agent', value: 'human_agent' },
    ],
  };
}

export function buildPropertyFollowUpText(prop: Record<string, any>, question: string): string {
  if (isAboutPrice(question)) {
    let text = `The asking price for this property is ${formatPrice(prop.askingPrice)}. `;
    if (prop.currency !== 'AED') {
      text += `(Currency: ${prop.currency}) `;
    }
    return `${text}Would you like information about financing options?`;
  }

  if (isAboutSize(question)) {
    let text = `This property is ${prop.actualArea} ${prop.areaUnit}. `;
    if (prop.rooms) {
      text += `It has ${prop.rooms} bedrooms. `;
    }
    return `${text}Would you like to know more details?`;
  }

  if (isAboutAvailability(question)) {
    let text = `This property is currently ${(prop.marketAvailability || 'available').replace('_', ' ')}. `;
    if (prop.occupancyStatus) {
      text += `Status: ${String(prop.occupancyStatus).replace('_', ' ')}. `;
    }
    return `${text}Would you like to schedule a viewing?`;
  }

  if (isAboutLocation(question)) {
    let text = `This property is located in ${prop.area || 'Dubai'}`;
    if (prop.cluster) {
      text += `, ${prop.cluster}`;
    }
    return `${text}. It's a great community with excellent amenities!`;
  }

  return (
    `Here's more information about this ${prop.propertyType || 'Property'}:\n` +
    `• Location: ${prop.area || 'Dubai'}\n` +
    `• Size: ${prop.actualArea || 0} ${prop.areaUnit || 'sq.ft'}\n` +
    `• Bedrooms: ${prop.rooms || 'Studio'}\n` +
    `• Price: ${formatPrice(prop.askingPrice)}\n` +
    `• Furnishing: ${(prop.furnishingLevel || 'unfurnished').replace('_', ' ')}\n`
  );
}
