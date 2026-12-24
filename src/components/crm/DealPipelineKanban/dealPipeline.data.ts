import type { PipelineDeal } from './dealPipeline.types';

export const INITIAL_PIPELINE_DEALS: readonly PipelineDeal[] = [
  {
    id: 'deal-101',
    title: 'Palm Jumeirah Signature Villa',
    clientName: 'Tariq Al Mansoor',
    propertyTitle: 'Frond G Villa #14',
    valueAed: 28500000,
    stage: 'qualified',
    agentName: 'Layla Hassan',
    updatedAt: '2026-12-24T10:00:00Z',
  },
  {
    id: 'deal-102',
    title: 'Downtown Penthouse',
    clientName: 'Elena Rostova',
    propertyTitle: 'Boulevard Point PH-02',
    valueAed: 14200000,
    stage: 'viewing',
    agentName: 'Omar Farooq',
    updatedAt: '2026-12-24T11:30:00Z',
  },
  {
    id: 'deal-103',
    title: 'Dubai Marina Waterfront 2BR',
    clientName: 'James Thornton',
    propertyTitle: 'Marina Gate II #2405',
    valueAed: 4150000,
    stage: 'negotiation',
    agentName: 'Nadia Karim',
    updatedAt: '2026-12-24T12:15:00Z',
  },
];
