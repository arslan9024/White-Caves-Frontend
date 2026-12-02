export const COMPLIANCE_RULES: Record<string, any> = {
  // RERA violation patterns
  yield_guarantee: {
    pattern:
      /(?:guaranteed|guarantee|promised|promise).*(?:return|yield|roi|profit|return on investment)/i,
    severity: 'critical',
    message: 'Cannot guarantee specific ROI or yields - RERA violation',
    suggestion: 'Replace with: "Based on market trends, similar properties have generated..."',
  },

  price_guarantee: {
    pattern: /(?:guaranteed|guarantee).*(?:price|appreciation|value)/i,
    severity: 'critical',
    message: 'Cannot guarantee property value appreciation',
    suggestion: 'Use: "Market analysis indicates potential for appreciation"',
  },

  illegal_frequency: {
    pattern: /(?:spam|bomb|blast|campaign).*(?:messages|contacts|numbers)/i,
    severity: 'high',
    message: 'Cannot conduct message spam or bombing campaigns',
    suggestion: 'Ensure compliance with anti-spam regulations',
  },

  unlicensed_advice: {
    pattern: /(?:investment|financing|mortgage|loan).*(?:advice|should|must|will)/i,
    severity: 'high',
    message: 'Cannot give financial or investment advice without proper licensing',
    suggestion: 'Recommend consulting with licensed financial advisor',
  },

  undisclosed_affiliation: {
    pattern: /I'm (?!from|with|representing|at).*(?:recommending|suggesting|advising)/i,
    severity: 'medium',
    message: 'Must disclose company affiliation clearly',
    suggestion: 'Include: "As a representative of [Company], I recommend..."',
  },

  omitted_information: {
    pattern: /^(?!.*(?:terms|condition|fee|cost|risk)).*(?:buy|invest|purchase)/i,
    severity: 'medium',
    message: 'Must disclose all material terms and conditions',
    suggestion: 'Include information about: terms, conditions, fees, costs, risks',
  },

  discriminatory_language: {
    pattern:
      /(?:only for|exclusively|restricted to|not suitable for).*(?:expats|nationals|families|single)/i,
    severity: 'critical',
    message: 'Discriminatory language or restrictions - RERA violation',
    suggestion: 'Remove discriminatory language; fair housing laws apply',
  },

  false_availability: {
    pattern: /(?:available|ready).*(?:immediately|now|today)/i,
    severity: 'high',
    message: 'Cannot claim availability without verifying current status',
    suggestion: 'Verify with Mary system first; use "expected to be available"',
  },

  misleading_features: {
    pattern: /(?:ocean view|beach|waterfront).*(?:villa|apartment)/i,
    severity: 'medium',
    message: 'Must verify actual property features and views',
    suggestion: 'Only mention confirmed features from property record',
  },
};
