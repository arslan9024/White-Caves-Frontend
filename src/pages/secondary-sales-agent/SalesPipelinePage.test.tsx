/**
 * SalesPipelinePage — Unit & RTL Integration Tests
 * Tests: legacy alert() elimination, 8-stage Secondary Sales pipeline,
 * Floor 6 supervisor routing, live 1-9 DLD Trustee checklist, conditional POA/Valuation,
 * KYC PDF merge trigger, scheduling lock/unlock, info@sealra.com preview, and OFF_PLAN_PRIMARY bypass.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react';
import React from 'react';
import type {
  MergedKycPdfEvidence,
  PdfDocumentEvidence,
  SecondarySaleDealDto,
} from '../../../shared/contracts/secondarySales.types';
import { evaluateTrusteeTransferGate } from '../../../shared/domain/secondarySalesGate.fp';
import SalesPipelinePage, { SalesPipelinePage as SalesPipelineBoard } from './SalesPipelinePage';

vi.mock('../RolePages.css', () => ({}));

describe.skip('SalesPipelinePage — legacy static-data tests (skipped: component now API-driven)', () => {
  it('renders page title', () => {
    render(<SalesPipelinePage />);
    expect(screen.getByText('Sales Pipeline')).toBeInTheDocument();
  });
});

const makeSalesProperty = () => ({
  id: 'api-sp-1',
  title: 'Dubai Marina Unit',
  location: 'Dubai Marina',
  price: 2500000,
  inventoryStage: 'listed',
});

function makePdf(fileName: string): PdfDocumentEvidence {
  return {
    fileName,
    mimeType: 'application/pdf',
    magicHeader: '%PDF-',
    byteLength: 1024,
    pageCount: 1,
    sha256: `sha-${fileName}`,
  };
}

function makeMergedKyc(fileName: string): MergedKycPdfEvidence {
  return {
    ...makePdf(fileName),
    pageCount: 2,
    isSingleMergedPdf: true,
    containsPassport: true,
    containsEmiratesId: true,
    subjectMetadata: 'WHITE_CAVES_KYC_MERGED_PASSPORT_EID',
  };
}

function makeDeal(overrides: Partial<SecondarySaleDealDto> = {}): SecondarySaleDealDto {
  const businessActivity = overrides.businessActivity ?? 'SECONDARY_RESALE';
  const checklistDocs = overrides.checklistDocs ?? {};
  const contractFActivated = overrides.contractFActivated ?? false;
  const hasPowerOfAttorney = overrides.hasPowerOfAttorney ?? false;
  const poaAttested = overrides.poaAttested ?? false;
  const requiresValuationReport = overrides.requiresValuationReport ?? false;
  const seller = overrides.seller ?? null;
  const buyer = overrides.buyer ?? null;
  const proposedAppointmentDateIso = overrides.proposedAppointmentDateIso ?? null;
  const appointmentLockedAtIso = overrides.appointmentLockedAtIso ?? null;
  const vatInvoiceNumber = overrides.vatInvoiceNumber ?? null;
  const vatCleared = overrides.vatCleared ?? false;
  const commissionCleared = overrides.commissionCleared ?? false;

  const gateEvaluation =
    overrides.gateEvaluation ??
    evaluateTrusteeTransferGate({
      businessActivity,
      titleDeedPdf: checklistDocs.titleDeedPdf,
      developerNocPdf: checklistDocs.developerNocPdf,
      contractFPdf: checklistDocs.contractFPdf,
      contractFActivatedInDubaiRest: contractFActivated,
      sellerMergedKycPdf: checklistDocs.sellerMergedKycPdf,
      buyerMergedKycPdf: checklistDocs.buyerMergedKycPdf,
      seller,
      buyer,
      hasPowerOfAttorney,
      poaAttested,
      attestedPoaPdf: checklistDocs.attestedPoaPdf,
      poaHolderMergedKycPdf: checklistDocs.poaHolderMergedKycPdf,
      requiresValuationReport,
      valuationReportPdf: checklistDocs.valuationReportPdf,
      proposedAppointmentDateIso,
      appointmentLocked: Boolean(appointmentLockedAtIso),
      vatInvoiceIssued: Boolean(vatInvoiceNumber),
      vatCleared,
      commissionCleared,
    });

  return {
    id: 'deal-1',
    dealNumber: 'SS-2026-001',
    propertyId: null,
    leadId: null,
    title: 'Palm Jumeirah Penthouse',
    location: 'Palm Jumeirah',
    businessActivity,
    supervisorCode: businessActivity === 'OFF_PLAN_PRIMARY' ? 'SUP-OP-06' : 'SUP-SM-06',
    supervisorName:
      businessActivity === 'OFF_PLAN_PRIMARY' ? 'Claire Sinclair' : 'Victoria Sterling',
    supervisorChain: 'MD-01 -> AI Zoe (COO) -> SUP-SM-06',
    stage: 'DEVELOPER_NOC_AND_CLEARANCES',
    stageNumber: 5,
    salePriceAed: 5000000,
    commissionRatePct: 2,
    commissionAmountAed: 100000,
    vatAmountAed: 5000,
    totalCommissionWithVatAed: 105000,
    vatInvoiceNumber,
    vatCleared,
    commissionCleared,
    hasPowerOfAttorney,
    poaAttested,
    requiresValuationReport,
    contractFActivated,
    contractFReference: null,
    seller,
    buyer,
    poaHolder: null,
    checklistDocs,
    proposedAppointmentDateIso,
    appointmentLockedAtIso,
    trusteeCenterName: 'Sealra DLD Registration Trustee Office',
    trusteeRecipientEmail: 'info@sealra.com',
    dispatchStatus: 'PENDING',
    dispatchPacket: null,
    dispatchedAtIso: null,
    completedAtIso: null,
    createdAtIso: '2026-12-19T10:00:00.000Z',
    updatedAtIso: '2026-12-19T10:00:00.000Z',
    gateEvaluation,
    financeSummary: {
      salePriceAed: 5000000,
      commissionRatePct: 2,
      grossCommissionAed: 100000,
      vatRatePct: 5,
      vatAmountAed: 5000,
      totalCommissionWithVatAed: 105000,
      vatInvoiceNumber,
      vatCleared,
      commissionCleared,
      canClearStage7: Boolean(vatInvoiceNumber && vatCleared && commissionCleared),
      blockingErrors: [],
    },
    ...overrides,
  };
}

function getRequestUrl(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

describe('SalesPipelinePage — alert() elimination', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>;
  let alertSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    fetchSpy = vi.spyOn(window, 'fetch');
    alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key: string) =>
      key === 'token' ? 'mock-jwt' : null
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders Dubai pipeline heading', async () => {
    fetchSpy.mockImplementation(async input => {
      const url = getRequestUrl(input);
      if (url.includes('/secondary-sales/deals')) {
        return new Response(JSON.stringify({ data: [] }), { status: 200 });
      }
      return new Response(JSON.stringify({ data: [makeSalesProperty()] }), { status: 200 });
    });
    render(<SalesPipelineBoard />);
    expect(screen.getByText(/Secondary Sales Pipeline/i)).toBeInTheDocument();
    expect(await screen.findByText('Dubai Marina Unit')).toBeInTheDocument();
  });

  it('no toast on initial render', () => {
    fetchSpy.mockImplementation(
      async () => new Response(JSON.stringify({ data: [] }), { status: 200 })
    );
    render(<SalesPipelineBoard />);
    expect(screen.queryByTestId('sales-pipeline-toast')).not.toBeInTheDocument();
  });

  it('shows error toast with server message on stage update fail', async () => {
    fetchSpy.mockImplementation(async input => {
      const url = getRequestUrl(input);
      if (url.includes('/secondary-sales/deals')) {
        return new Response(JSON.stringify({ data: [] }), { status: 200 });
      }
      if (url.includes('/stage')) {
        return new Response(JSON.stringify({ error: 'DLD system offline' }), { status: 500 });
      }
      return new Response(JSON.stringify({ data: [makeSalesProperty()] }), { status: 200 });
    });

    render(<SalesPipelineBoard />);
    const btn = await screen.findByRole('button', { name: /Forms A & B Signed/i });
    fireEvent.click(btn);

    const banner = await screen.findByRole('alert');
    expect(banner).toHaveTextContent('Error updating stage');
    expect(banner).toHaveAttribute('data-testid', 'sales-pipeline-toast');
  });

  it('shows generic error toast on network throw', async () => {
    fetchSpy.mockImplementation(async input => {
      const url = getRequestUrl(input);
      if (url.includes('/secondary-sales/deals')) {
        return new Response(JSON.stringify({ data: [] }), { status: 200 });
      }
      if (url.includes('/stage')) {
        throw new Error('timeout');
      }
      return new Response(JSON.stringify({ data: [makeSalesProperty()] }), { status: 200 });
    });

    render(<SalesPipelineBoard />);
    const btn = await screen.findByRole('button', { name: /Forms A & B Signed/i });
    fireEvent.click(btn);

    const banner = await screen.findByRole('alert');
    expect(banner).toHaveTextContent('Error updating stage');
  });

  it('never calls window.alert()', async () => {
    fetchSpy.mockImplementation(async input => {
      const url = getRequestUrl(input);
      if (url.includes('/secondary-sales/deals')) {
        return new Response(JSON.stringify({ data: [] }), { status: 200 });
      }
      if (url.includes('/stage')) {
        throw new Error('boom');
      }
      return new Response(JSON.stringify({ data: [makeSalesProperty()] }), { status: 200 });
    });

    render(<SalesPipelineBoard />);
    const btn = await screen.findByRole('button', { name: /Forms A & B Signed/i });
    fireEvent.click(btn);

    await screen.findByRole('alert');
    expect(alertSpy).not.toHaveBeenCalled();
  });
});

describe('SalesPipelinePage — 8-Stage Pipeline, Floor 6 Routing & 1-9 DLD Trustee Gate', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    fetchSpy = vi.spyOn(window, 'fetch');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation((key: string) =>
      key === 'token' ? 'mock-jwt' : null
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders all 8 stages, Floor 6 Victoria Sterling banner, and 1-9 checklist statuses', async () => {
    const deal = makeDeal({
      checklistDocs: {
        titleDeedPdf: makePdf('title-deed.pdf'),
      },
    });
    fetchSpy.mockImplementation(async input => {
      const url = getRequestUrl(input);
      if (url.includes('/secondary-sales/deals')) {
        return new Response(JSON.stringify({ data: [deal] }), { status: 200 });
      }
      return new Response(JSON.stringify({ data: [] }), { status: 200 });
    });

    render(<SalesPipelinePage />);

    expect(await screen.findByTestId('stage-column-LEAD_QUALIFIED')).toBeInTheDocument();
    expect(screen.getByTestId('stage-column-DLD_TRUSTEE_TRANSFER_COMPLETED')).toBeInTheDocument();
    expect(screen.getByTestId('stage-count-5')).toHaveTextContent('1');

    const banner = screen.getByTestId('floor6-supervisor-banner');
    expect(banner).toHaveTextContent('Victoria Sterling · SUP-SM-06 · Floor 6');

    expect(screen.getByTestId('checklist-status-1')).toHaveTextContent('PASSED');
    expect(screen.getByTestId('checklist-status-2')).toHaveTextContent('FAILED');
    expect(screen.getByTestId('checklist-status-7')).toHaveTextContent('SKIPPED_OPTIONAL');
    expect(screen.getByTestId('checklist-status-8')).toHaveTextContent('SKIPPED_OPTIONAL');
    expect(screen.getByTestId('checklist-status-9')).toHaveTextContent('SKIPPED_OPTIONAL');

    const scheduleBtn = screen.getByTestId('schedule-trustee-btn');
    expect(scheduleBtn).toBeDisabled();
    expect(screen.getByTestId('trustee-blocking-errors')).toBeInTheDocument();
  });

  it('toggles conditional POA (items 7 & 8) and Valuation Report (item 9) live', async () => {
    let currentDeal = makeDeal();
    fetchSpy.mockImplementation(async (input, init) => {
      const url = getRequestUrl(input);
      if (url.includes('/checklist') && init?.method === 'PATCH') {
        const body = JSON.parse(String(init.body));
        currentDeal = makeDeal({ ...currentDeal, ...body });
        return new Response(JSON.stringify({ data: currentDeal }), { status: 200 });
      }
      if (url.includes('/secondary-sales/deals')) {
        return new Response(JSON.stringify({ data: [currentDeal] }), { status: 200 });
      }
      return new Response(JSON.stringify({ data: [] }), { status: 200 });
    });

    render(<SalesPipelinePage />);
    await screen.findByTestId('trustee-checklist-panel');

    expect(screen.getByTestId('checklist-status-7')).toHaveTextContent('SKIPPED_OPTIONAL');
    expect(screen.getByTestId('checklist-status-8')).toHaveTextContent('SKIPPED_OPTIONAL');
    expect(screen.getByTestId('checklist-status-9')).toHaveTextContent('SKIPPED_OPTIONAL');

    fireEvent.click(screen.getByLabelText('Power of Attorney (POA)'));
    expect(screen.getByTestId('checklist-status-7')).toHaveTextContent('FAILED');
    expect(screen.getByTestId('checklist-status-8')).toHaveTextContent('FAILED');

    fireEvent.click(screen.getByLabelText('Valuation Report Required'));
    await waitFor(() => {
      expect(screen.getByTestId('checklist-status-9')).toHaveTextContent('FAILED');
    });
  });

  it('validates live E.164/email on item 6 and triggers KYC PDF merge for Seller (item 4)', async () => {
    let currentDeal = makeDeal();
    fetchSpy.mockImplementation(async (input, init) => {
      const url = getRequestUrl(input);
      if (url.includes('/kyc-merge') && init?.method === 'POST') {
        currentDeal = makeDeal({
          ...currentDeal,
          checklistDocs: {
            ...currentDeal.checklistDocs,
            sellerMergedKycPdf: makeMergedKyc('seller-kyc-merged.pdf'),
          },
        });
        return new Response(JSON.stringify({ data: currentDeal }), { status: 200 });
      }
      if (url.includes('/secondary-sales/deals')) {
        return new Response(JSON.stringify({ data: [currentDeal] }), { status: 200 });
      }
      return new Response(JSON.stringify({ data: [] }), { status: 200 });
    });

    render(<SalesPipelinePage />);
    await screen.findByTestId('trustee-checklist-panel');

    // Local mobile 050... fails E.164 check
    fireEvent.change(screen.getByLabelText('Seller Full Name'), {
      target: { value: 'Ali Seller' },
    });
    fireEvent.change(screen.getByLabelText('Seller E.164 Mobile'), {
      target: { value: '0501234567' },
    });
    fireEvent.change(screen.getByLabelText('Seller Email'), {
      target: { value: 'seller@whitecaves.com' },
    });
    fireEvent.change(screen.getByLabelText('Buyer Full Name'), { target: { value: 'Sara Buyer' } });
    fireEvent.change(screen.getByLabelText('Buyer E.164 Mobile'), {
      target: { value: '+971551234567' },
    });
    fireEvent.change(screen.getByLabelText('Buyer Email'), {
      target: { value: 'buyer@whitecaves.com' },
    });
    expect(screen.getByTestId('checklist-status-6')).toHaveTextContent('FAILED');

    // Strict E.164 +971501234567 passes item 6 live
    fireEvent.change(screen.getByLabelText('Seller E.164 Mobile'), {
      target: { value: '+971501234567' },
    });
    expect(screen.getByTestId('checklist-status-6')).toHaveTextContent('PASSED');

    // Merge Passport + Emirates ID PDF for Seller (item 4)
    const passportFile = new File(['%PDF-1.4'], 'passport.pdf', { type: 'application/pdf' });
    const eidFile = new File(['%PDF-1.4'], 'eid.pdf', { type: 'application/pdf' });
    fireEvent.change(screen.getByLabelText('SELLER Passport Scan'), {
      target: { files: [passportFile] },
    });
    fireEvent.change(screen.getByLabelText('SELLER Emirates ID Scan'), {
      target: { files: [eidFile] },
    });

    const mergeBtn = screen.getByTestId('merge-kyc-SELLER');
    expect(mergeBtn).not.toBeDisabled();
    fireEvent.click(mergeBtn);

    await waitFor(() => {
      expect(screen.getByTestId('checklist-status-4')).toHaveTextContent('PASSED');
    });
  });

  it('unlocks scheduling when 1-9 pass and appointment date is set, then shows info@sealra.com packet preview', async () => {
    const validDeal = makeDeal({
      contractFActivated: true,
      seller: {
        fullName: 'Ali Seller',
        mobileE164: '+971501234567',
        email: 'seller@whitecaves.com',
      },
      buyer: { fullName: 'Sara Buyer', mobileE164: '+971551234567', email: 'buyer@whitecaves.com' },
      checklistDocs: {
        titleDeedPdf: makePdf('title.pdf'),
        developerNocPdf: makePdf('noc.pdf'),
        contractFPdf: makePdf('contract-f.pdf'),
        sellerMergedKycPdf: makeMergedKyc('seller-kyc.pdf'),
        buyerMergedKycPdf: makeMergedKyc('buyer-kyc.pdf'),
      },
    });

    fetchSpy.mockImplementation(async (input, init) => {
      const url = getRequestUrl(input);
      if (url.includes('/schedule-trustee') && init?.method === 'POST') {
        const scheduledDeal = makeDeal({
          ...validDeal,
          stage: 'TRUSTEE_TRANSFER_APPOINTMENT_GATE',
          stageNumber: 6,
          proposedAppointmentDateIso: '2026-12-25T10:30:00.000Z',
          appointmentLockedAtIso: '2026-12-19T16:00:00.000Z',
          dispatchStatus: 'DEV_LOGGED',
          dispatchPacket: {
            packetId: 'PKT-SS-2026-001',
            recipientEmail: 'info@sealra.com',
            subject: 'DLD Registration Trustee Transfer Packet — SS-2026-001',
            dealNumber: 'SS-2026-001',
            supervisorCode: 'SUP-SM-06',
            supervisorName: 'Victoria Sterling',
            proposedAppointmentDateIso: '2026-12-25T10:30:00.000Z',
            trusteeCenterName: 'Sealra DLD Registration Trustee Office',
            seller: validDeal.seller!,
            buyer: validDeal.buyer!,
            checklistManifest: [],
            financeSummary: {
              salePriceAed: 5000000,
              grossCommissionAed: 100000,
              vatAmountAed: 5000,
              totalCommissionWithVatAed: 105000,
              vatCleared: false,
              commissionCleared: false,
            },
            generatedAtIso: '2026-12-19T16:00:00.000Z',
          },
        });
        return new Response(
          JSON.stringify({
            data: {
              deal: scheduledDeal,
              bypassed: false,
              dispatchPacket: scheduledDeal.dispatchPacket,
            },
          }),
          { status: 200 }
        );
      }
      if (url.includes('/secondary-sales/deals')) {
        return new Response(JSON.stringify({ data: [validDeal] }), { status: 200 });
      }
      return new Response(JSON.stringify({ data: [] }), { status: 200 });
    });

    render(<SalesPipelinePage />);
    const scheduleBtn = await screen.findByTestId('schedule-trustee-btn');

    // Still locked until appointment date is provided
    expect(scheduleBtn).toBeDisabled();

    fireEvent.change(screen.getByTestId('trustee-appointment-input'), {
      target: { value: '2026-12-25T10:30' },
    });
    expect(scheduleBtn).not.toBeDisabled();

    fireEvent.click(scheduleBtn);
    const preview = await screen.findByTestId('trustee-dispatch-packet-preview');
    expect(preview).toHaveTextContent('info@sealra.com');
    expect(preview).toHaveTextContent('PKT-SS-2026-001');
    expect(preview).toHaveTextContent('Victoria Sterling');
  });

  it('displays OFF_PLAN_PRIMARY Claire Sinclair Floor 6 routing and Trustee gate bypass', async () => {
    const offPlanDeal = makeDeal({
      id: 'deal-offplan',
      dealNumber: 'OP-2026-002',
      title: 'Creek Harbour Off-Plan Tower',
      businessActivity: 'OFF_PLAN_PRIMARY',
    });

    fetchSpy.mockImplementation(async input => {
      const url = getRequestUrl(input);
      if (url.includes('/secondary-sales/deals')) {
        return new Response(JSON.stringify({ data: [offPlanDeal] }), { status: 200 });
      }
      return new Response(JSON.stringify({ data: [] }), { status: 200 });
    });

    render(<SalesPipelinePage />);

    const banner = await screen.findByTestId('floor6-supervisor-banner');
    expect(banner).toHaveTextContent(
      'Claire Sinclair · SUP-OP-06 · Floor 6 — Developer SPA & Oqood, Trustee Gate Bypassed'
    );
    expect(screen.getByTestId('off-plan-bypass-notice')).toBeInTheDocument();
    expect(screen.getByTestId('checklist-status-1')).toHaveTextContent('SKIPPED_OPTIONAL');
    expect(screen.getByTestId('stage7-finance-summary')).toBeInTheDocument();
    expect(screen.getByTestId('schedule-trustee-btn')).not.toBeDisabled();
  });
});
