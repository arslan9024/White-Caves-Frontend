export const assistantDocsBatch1b = {
  sophia: {
    overview: 'Sales Pipeline Manager with deal tracking, forecasting, and commission calculations',
    phase: 'Production',
    version: '1.5',
    features: [
      { name: 'Deal Tracker', status: 'active', description: 'Track deals from offer to closing' },
      {
        name: 'Sales Pipeline',
        status: 'active',
        description: 'Visual deal progression management',
      },
      {
        name: 'Sales Forecasting',
        status: 'active',
        description: 'Revenue predictions and trends',
      },
      {
        name: 'Commission Calculator',
        status: 'active',
        description: 'Automated commission calculations',
      },
      {
        name: 'Territory Management',
        status: 'active',
        description: 'Agent territory assignments',
      },
      {
        name: 'Performance Dashboard',
        status: 'active',
        description: 'Agent and team performance metrics',
      },
    ],
    roadmap: [
      { feature: 'AI Deal Probability', quarter: 'Q2 2025' },
      { feature: 'Competitive Analysis', quarter: 'Q3 2025' },
    ],
    integrations: ['Clara (Leads)', 'Theodora (Finance)', 'Zoe (Executive)'],
    dataFlows: { inputs: ['Clara'], outputs: ['Theodora', 'Zoe'] },
  },
  theodora: {
    overview: 'Finance Director managing invoicing, payments, escrow, and financial reporting',
    phase: 'Production',
    version: '1.7',
    features: [
      { name: 'Invoice Management', status: 'active', description: 'Create and track invoices' },
      { name: 'Payment Tracker', status: 'active', description: 'Payment status and history' },
      {
        name: 'Escrow Management',
        status: 'active',
        description: 'Secure transaction holding accounts',
      },
      {
        name: 'Financial Reports',
        status: 'active',
        description: 'P&L, balance sheets, cash flow',
      },
      { name: 'Budget Analysis', status: 'active', description: 'Department budget tracking' },
      { name: 'Commission Payouts', status: 'active', description: 'Agent commission processing' },
    ],
    roadmap: [
      { feature: 'Stripe Integration', quarter: 'Q1 2025' },
      { feature: 'Automated Reconciliation', quarter: 'Q2 2025' },
    ],
    integrations: ['Sophia (Sales)', 'Daisy (Leasing)', 'Laila (Compliance)', 'Stripe'],
    dataFlows: { inputs: ['Sophia', 'Daisy'], outputs: ['Laila', 'Zoe'] },
  },
  olivia: {
    overview: 'Marketing & Automation Manager for campaigns, listings, and market intelligence',
    phase: 'Production',
    version: '1.8',
    features: [
      {
        name: 'Campaign Manager',
        status: 'active',
        description: 'Multi-channel marketing campaigns',
      },
      {
        name: 'Property Availability Sync',
        status: 'active',
        description: 'Auto-sync with Mary inventory',
      },
      {
        name: 'Social Media Hub',
        status: 'active',
        description: 'Schedule and publish social content',
      },
      {
        name: 'Listing Optimization',
        status: 'active',
        description: 'SEO and listing quality tools',
      },
      {
        name: 'Market Intelligence',
        status: 'active',
        description: 'Competitor tracking from Bayut/Dubizzle',
      },
      {
        name: 'Content Automation',
        status: 'active',
        description: 'AI-generated property descriptions',
      },
    ],
    roadmap: [
      { feature: 'AI Content Writer', quarter: 'Q2 2025' },
      { feature: 'Video Marketing Tools', quarter: 'Q3 2025' },
    ],
    integrations: ['Mary (Inventory)', 'Bayut', 'Property Finder', 'Dubizzle'],
    dataFlows: { inputs: ['Mary'], outputs: ['Zoe'] },
  },
  laila: {
    overview: 'Compliance Officer managing KYC/AML, regulatory compliance, and audit trails',
    phase: 'Production',
    version: '1.4',
    features: [
      {
        name: 'KYC Verification',
        status: 'active',
        description: 'Client identity verification workflows',
      },
      { name: 'AML Monitoring', status: 'active', description: 'Anti-money laundering checks' },
      {
        name: 'Contract Review',
        status: 'active',
        description: 'Legal document compliance checks',
      },
      { name: 'Audit Trail', status: 'active', description: 'Immutable activity logging' },
      {
        name: 'Regulatory Alerts',
        status: 'active',
        description: 'RERA/DLD compliance notifications',
      },
      { name: 'Risk Scoring', status: 'active', description: 'Transaction risk assessment' },
    ],
    roadmap: [
      { feature: 'UAE Pass Integration', quarter: 'Q1 2025' },
      { feature: 'Automated PEP Screening', quarter: 'Q2 2025' },
    ],
    integrations: ['Theodora (Finance)', 'Clara (Leads)', 'Evangeline (Legal)'],
    dataFlows: { inputs: ['Theodora', 'Clara'], outputs: ['Zoe', 'Evangeline'] },
  },
  aurora: {
    overview:
      'CTO & Systems Architect overseeing technical operations, deployments, and AI governance',
    phase: 'Production',
    version: '1.6',
    features: [
      {
        name: 'System Health Dashboard',
        status: 'active',
        description: 'Real-time infrastructure monitoring',
      },
      {
        name: 'Deployment Pipeline',
        status: 'active',
        description: 'CI/CD and release management',
      },
      {
        name: 'Documentation Hub',
        status: 'active',
        description: 'Technical documentation portal',
      },
      {
        name: 'AI Governance',
        status: 'active',
        description: 'AI assistant performance and controls',
      },
      {
        name: 'Application Portfolio',
        status: 'active',
        description: 'Manage all company applications',
      },
      { name: 'Performance Analytics', status: 'active', description: 'App performance metrics' },
    ],
    roadmap: [
      { feature: 'Automated Testing Suite', quarter: 'Q2 2025' },
      { feature: 'Disaster Recovery Dashboard', quarter: 'Q3 2025' },
    ],
    integrations: ['All Assistants', 'GitHub', 'Vercel'],
    dataFlows: { inputs: ['All'], outputs: ['All'] },
  },
};
