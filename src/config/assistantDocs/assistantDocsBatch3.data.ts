export const assistantDocsBatch3 = {
  kairos: {
    overview: 'Luxury Concierge & VIP Experience curator for high-net-worth clients',
    phase: 'Production',
    version: '1.0',
    features: [
      { name: 'VIP Client Manager', status: 'active', description: 'Premium client database' },
      {
        name: 'Concierge Services',
        status: 'active',
        description: 'Personalized service coordination',
      },
      {
        name: 'Lifestyle Coordination',
        status: 'active',
        description: 'Interior design, relocation services',
      },
      {
        name: 'Partner Network',
        status: 'active',
        description: 'Premium service provider directory',
      },
      {
        name: 'Exclusive Access',
        status: 'active',
        description: 'Early access to premium listings',
      },
      {
        name: 'White-Glove Service',
        status: 'active',
        description: 'End-to-end transaction support',
      },
    ],
    roadmap: [
      { feature: 'Private Jet Booking', quarter: 'Q2 2025' },
      { feature: 'Art Collection Advisory', quarter: 'Q4 2025' },
    ],
    integrations: ['Clara (Leads)', 'Linda (WhatsApp)', 'Sophia (Sales)'],
    dataFlows: { inputs: ['Clara', 'Sophia'], outputs: ['Clara', 'Linda'] },
  },
  maven: {
    overview:
      'Investment Strategy & Portfolio Optimizer analyzing yields and providing investment advice',
    phase: 'Production',
    version: '1.0',
    features: [
      {
        name: 'Portfolio Analysis',
        status: 'active',
        description: 'Multi-property portfolio tracking',
      },
      { name: 'Yield Optimization', status: 'active', description: 'Rental yield maximization' },
      {
        name: 'Tax Planning',
        status: 'active',
        description: 'Tax-efficient investment strategies',
      },
      { name: 'Investment Advice', status: 'active', description: 'Buy/hold/sell recommendations' },
      { name: 'Risk Assessment', status: 'active', description: 'Investment risk scoring' },
      {
        name: 'Performance Tracking',
        status: 'active',
        description: 'ROI and appreciation tracking',
      },
    ],
    roadmap: [
      { feature: 'Golden Visa Calculator', quarter: 'Q2 2025' },
      { feature: 'International Market Comparison', quarter: 'Q4 2025' },
    ],
    integrations: ['Cipher (Market)', 'Theodora (Finance)', 'Mary (Inventory)', 'Zoe (Executive)'],
    dataFlows: { inputs: ['Cipher', 'Theodora', 'Mary'], outputs: ['Zoe', 'Clara'] },
  },
};
