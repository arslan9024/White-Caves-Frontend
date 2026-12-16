import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '../../../../__tests__/utils/test-helpers';
import { OntologyActionsPage } from '../OntologyActionsPage';
import * as ontologyApi from '../../../../utils/ontologyApi.fp';

describe('OntologyActionsPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders FIFO task/command/event queues and RUP task codes', async () => {
    vi.spyOn(ontologyApi, 'fetchOntologyActions').mockResolvedValue([
      {
        id: 'act-1',
        name: 'LEAD_GEN',
        actionType: 'FIFO_QUEUE_ITEM',
        initiatorActorRoles: ['AI_COO'],
        targetObjectId: 'lead-pipeline',
        guardrailRules: ['AEG-043-P'],
        auditEventOutput: 'LEAD_GEN_QUEUED',
      },
      {
        id: 'act-2',
        name: 'OUTREACH_DISPATCH',
        actionType: 'COMMAND',
        initiatorActorRoles: ['AI_SALES'],
        targetObjectId: 'whatsapp-gateway',
        guardrailRules: ['TURING-HARDWARE-FAILFAST-020'],
        auditEventOutput: 'OUTREACH_DISPATCHED',
      },
      {
        id: 'act-3',
        name: 'RUP-01-VERIFY',
        actionType: 'RUP_TASK',
        initiatorActorRoles: ['ADMIN'],
        targetObjectId: 'ejari-contract',
        guardrailRules: ['AEG-042'],
        auditEventOutput: 'RUP_VERIFIED',
      },
    ]);

    renderWithProviders(<OntologyActionsPage />);

    const listBtn = await screen.findByRole('button', { name: /pipelines/i });
    fireEvent.click(listBtn);

    await waitFor(() => {
      expect(screen.getByText('LEAD_GEN')).toBeInTheDocument();
      expect(screen.getByText('OUTREACH_DISPATCH')).toBeInTheDocument();
      expect(screen.getByText('RUP-01-VERIFY')).toBeInTheDocument();
    });
  });
});
