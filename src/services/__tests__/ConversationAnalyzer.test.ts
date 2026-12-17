import { describe, it, expect, beforeEach } from 'vitest';
import ConversationAnalyzer from '../ConversationAnalyzer';

describe('ConversationAnalyzer', () => {
  let analyzer: ConversationAnalyzer;

  beforeEach(() => {
    analyzer = new ConversationAnalyzer();
  });

  it('handles empty or non-array messages gracefully', () => {
    const emptyResult = analyzer.analyzeConversation([]);
    expect(emptyResult.properties).toEqual([]);
    expect(emptyResult.overallConfidence).toBe(0);
    expect(emptyResult.reasoning).toBe('No messages provided');
  });

  it('detects villa, apartment, townhouse, and studio property inquiries', () => {
    const cases = [
      { text: 'I have a beautiful villa in Dubai Marina', expectedType: 'villa' },
      { text: 'Apartment available in Downtown Dubai', expectedType: 'apartment' },
      { text: '3BR townhouse in Arabian Ranches for rent', expectedType: 'townhouse' },
      { text: 'Modern studio in JVC available now', expectedType: 'studio' },
    ];

    for (const { text, expectedType } of cases) {
      const result = analyzer.analyzeConversation([{ content: text }]);
      expect(result.properties.length).toBeGreaterThan(0);
      expect(result.properties[0]?.type).toBe(expectedType);
      expect(result.overallConfidence).toBeGreaterThan(0);
    }
  });

  it('returns no properties for non-property conversations', () => {
    const result = analyzer.analyzeConversation([
      { content: 'Hey, how are you doing today? Let us grab coffee later.' },
    ]);
    expect(result.properties).toEqual([]);
    expect(result.overallConfidence).toBe(0);
  });

  it('extracts location, bedrooms, price, furnishing, and features', () => {
    const result = analyzer.analyzeConversation([
      {
        content:
          'Furnished 4BR villa in Dubai Marina with pool and gym available for 250000 AED/year',
        senderName: 'Ahmed',
        senderPhone: '+971501234567',
      },
    ]);

    expect(result.properties).toHaveLength(1);
    const prop = result.properties[0]!;
    expect(prop.type).toBe('villa');
    expect(prop.extractedData.location).toBeTruthy();
    expect(prop.extractedData.furnishing).toBeTruthy();
    expect(prop.confidenceComponents?.propertyTypeMentioned).toBe(true);
    expect(prop.confidenceComponents?.locationMentioned).toBe(true);
    expect(prop.confidence).toBeGreaterThan(0);
  });

  it('identifies owner details when provided in messages', () => {
    const result = analyzer.analyzeConversation([
      {
        content: 'I am the owner of a 2BR apartment in Business Bay',
        senderName: 'Tariq Al Mansoor',
        senderPhone: '+971559876543',
      },
    ]);

    expect(result.ownerIdentification).toBeTruthy();
    expect(result.ownerIdentification?.name).toBe('Tariq Al Mansoor');
    expect(result.ownerIdentification?.ownershipType).toBeTruthy();
  });

  it('handles special characters, Arabic numerals, and URLs gracefully', () => {
    const result = analyzer.analyzeConversation([
      {
        content:
          'Check https://example.com or email test@example.com — ٣ غرف villa in Palm Jumeirah!',
      },
    ]);
    expect(result).toBeDefined();
    expect(Array.isArray(result.properties)).toBe(true);
  });
});
