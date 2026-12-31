import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FleetRolesAdminTab } from './FleetRolesAdminTab';
import { WhatsAppFleetView } from './WhatsAppFleetView';
import { DEFAULT_TIER_FEATURES, NINA_CAMPAIGN_FEATURES } from './fleetRoles.constants';
import type {
  FleetSimRoleDTO,
  NinaFeaturePermissions,
  WhatsAppFleetRolePresetDTO,
} from './fleetRoles.types';

const socketHandlers: Record<string, Array<(payload: unknown) => void>> = {};

vi.mock('socket.io-client', () => ({
  io: () => ({
    on: (event: string, cb: (payload: unknown) => void) => {
      if (!socketHandlers[event]) socketHandlers[event] = [];
      socketHandlers[event].push(cb);
    },
    disconnect: vi.fn(),
  }),
}));

const authFetchMock = vi.fn();

vi.mock('../../../utils/authFetch', () => ({
  authFetch: (...args: unknown[]) => authFetchMock(...args),
}));

function emitSocket(event: string, payload: unknown): void {
  act(() => {
    for (const cb of socketHandlers[event] ?? []) {
      cb(payload);
    }
  });
}

const MASTER_DIGITS = '971505760056';
const HELPER_DIGITS = '971501111111';
const REVIEW_DIGITS = '971563616136';
const SERVANT_DIGITS = '971503333333';
const HUNTER_DIGITS = '971504444444';

function makeSim(
  overrides: Partial<FleetSimRoleDTO> &
    Pick<FleetSimRoleDTO, 'phoneDigits' | 'maskedMsisdn' | 'roleTier'>
): FleetSimRoleDTO {
  const { phoneDigits, maskedMsisdn, roleTier, ...rest } = overrides;
  const features: NinaFeaturePermissions = {
    ...DEFAULT_TIER_FEATURES[roleTier],
    ...(overrides.features ?? {}),
  };
  return {
    phoneDigits,
    sessionId: `session-${phoneDigits}`,
    maskedMsisdn,
    displayName: `Line ${maskedMsisdn}`,
    roleTier,
    approvalStatus: 'APPROVED',
    isLocked: roleTier === 'SOVEREIGN_MASTER',
    lockedReason: roleTier === 'SOVEREIGN_MASTER' ? 'SOVEREIGN_MASTER_PERMANENT_LOCK' : null,
    disabledFeatures: [],
    snapshotSha256: null,
    snapshotUpdatedAt: null,
    approvedAt: '2026-12-19T12:00:00.000Z',
    updatedAt: '2026-12-19T12:00:00.000Z',
    ...rest,
    features,
  };
}

function makePreset(
  overrides: Partial<WhatsAppFleetRolePresetDTO> &
    Pick<WhatsAppFleetRolePresetDTO, 'id' | 'name' | 'roleTier'>
): WhatsAppFleetRolePresetDTO {
  const { id, name, roleTier, ...rest } = overrides;
  return {
    id,
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    description: `${name} template`,
    roleTier,
    features: { ...DEFAULT_TIER_FEATURES[roleTier], ...(overrides.features ?? {}) },
    isSystem: false,
    createdAt: '2026-12-19T12:00:00.000Z',
    updatedAt: '2026-12-19T12:00:00.000Z',
    ...rest,
  };
}

function buildInitialFixtures(): {
  sims: FleetSimRoleDTO[];
  presets: WhatsAppFleetRolePresetDTO[];
} {
  const sims: FleetSimRoleDTO[] = [
    makeSim({
      phoneDigits: MASTER_DIGITS,
      maskedMsisdn: '***0056',
      displayName: 'Primary Sovereign Master',
      roleTier: 'SOVEREIGN_MASTER',
      approvalStatus: 'APPROVED',
      isLocked: true,
      lockedReason: 'SOVEREIGN_MASTER_PERMANENT_LOCK',
    }),
    makeSim({
      phoneDigits: HELPER_DIGITS,
      maskedMsisdn: '***1111',
      displayName: 'Master Helper Line',
      roleTier: 'MASTER_HELPER',
      approvalStatus: 'APPROVED',
      isLocked: false,
    }),
    makeSim({
      phoneDigits: REVIEW_DIGITS,
      maskedMsisdn: '***6136',
      displayName: 'Quarantined Review Line',
      roleTier: 'HUNTER',
      approvalStatus: 'UNDER_REVIEW',
      isLocked: true,
      lockedReason: 'UNDER_REVIEW_READ_ONLY_ISOLATION',
      features: {
        COLD_INVENTORY_SCOUT: false,
        COLD_LEAD_OUTREACH: false,
        WARM_NURTURE_FOLLOWUP: false,
        VIEWING_SCHEDULER: false,
        DOCUMENT_COLLECTION: false,
        DEAL_CLOSING_NEGOTIATION: false,
        OWNER_CONTACT_UNMASK: false,
        FLEET_ADMIN_OVERRIDE: false,
      },
    }),
    makeSim({
      phoneDigits: SERVANT_DIGITS,
      maskedMsisdn: '***3333',
      displayName: 'Staff Servant Line',
      roleTier: 'SERVANT',
      approvalStatus: 'APPROVED',
      isLocked: false,
    }),
    makeSim({
      phoneDigits: HUNTER_DIGITS,
      maskedMsisdn: '***4444',
      displayName: 'External Hunter Line',
      roleTier: 'HUNTER',
      approvalStatus: 'PENDING',
      isLocked: false,
    }),
  ];

  const presets: WhatsAppFleetRolePresetDTO[] = [
    makePreset({
      id: 'preset-sys-servant',
      name: 'Staff Servant Standard',
      roleTier: 'SERVANT',
      isSystem: true,
    }),
    makePreset({
      id: 'preset-custom-leasing',
      name: 'Dubai Leasing Servant',
      roleTier: 'SERVANT',
      isSystem: false,
      features: {
        ...DEFAULT_TIER_FEATURES.SERVANT,
        OWNER_CONTACT_UNMASK: true,
      },
    }),
  ];

  return { sims, presets };
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

function setupDefaultMocks(initial = buildInitialFixtures()) {
  let currentSims = [...initial.sims];
  let currentPresets = [...initial.presets];

  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      jsonResponse({
        success: true,
        data: {
          seq: 1,
          generatedAt: '2026-12-19T12:00:00.000Z',
          totalSims: 1,
          readyCount: 1,
          pairingCount: 0,
          disconnectedCount: 0,
          bootQueue: { active: false, currentPhoneDigits: null, completed: 1, total: 1 },
          master: null,
          secondaries: [],
          sims: [],
        },
      })
    )
  );

  authFetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
    const method = (init?.method ?? 'GET').toUpperCase();

    if (url === '/api/whatsapp/fleet/roles' && method === 'GET') {
      return jsonResponse({ success: true, data: { sims: currentSims, presets: currentPresets } });
    }

    const patchMatch = /^\/api\/whatsapp\/fleet\/(\d+)\/role$/.exec(url);
    if (patchMatch && method === 'PATCH') {
      const phoneDigits = patchMatch[1];
      const body = JSON.parse(String(init?.body ?? '{}')) as {
        features?: Partial<NinaFeaturePermissions>;
        presetId?: string;
        roleTier?: FleetSimRoleDTO['roleTier'];
        approvalStatus?: FleetSimRoleDTO['approvalStatus'];
      };
      const existing = currentSims.find(s => s.phoneDigits === phoneDigits);
      if (!existing) {
        return jsonResponse({ success: false, error: 'SIM_NOT_FOUND' }, 404);
      }
      const preset = body.presetId ? currentPresets.find(p => p.id === body.presetId) : undefined;
      const updated: FleetSimRoleDTO = {
        ...existing,
        roleTier: preset ? preset.roleTier : (body.roleTier ?? existing.roleTier),
        approvalStatus: body.approvalStatus ?? existing.approvalStatus,
        features: preset
          ? { ...preset.features }
          : { ...existing.features, ...(body.features ?? {}) },
      };
      currentSims = currentSims.map(s => (s.phoneDigits === phoneDigits ? updated : s));
      return jsonResponse({ success: true, data: updated });
    }

    if (url === '/api/whatsapp/fleet/roles/presets' && method === 'POST') {
      const body = JSON.parse(String(init?.body ?? '{}')) as {
        name: string;
        description?: string;
        roleTier: WhatsAppFleetRolePresetDTO['roleTier'];
        features: NinaFeaturePermissions;
      };
      const created = makePreset({
        id: `preset-custom-${currentPresets.length + 1}`,
        name: body.name,
        description: body.description ?? null,
        roleTier: body.roleTier,
        features: body.features,
        isSystem: false,
      });
      currentPresets = [...currentPresets, created];
      return jsonResponse({ success: true, data: created }, 201);
    }

    const deleteMatch = /^\/api\/whatsapp\/fleet\/roles\/presets\/([^/]+)$/.exec(url);
    if (deleteMatch && method === 'DELETE') {
      const presetId = decodeURIComponent(deleteMatch[1]);
      currentPresets = currentPresets.filter(p => p.id !== presetId);
      return jsonResponse({ success: true, data: { deleted: true, id: presetId } });
    }

    return jsonResponse({ success: false, error: `Unhandled mock: ${method} ${url}` }, 404);
  });
}

describe('FleetRolesAdminTab & WhatsAppFleetView Admin Roles', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.keys(socketHandlers).forEach(k => delete socketHandlers[k]);
    window.history.replaceState({}, '', '/aicc-sanctum/linda/whatsapp-fleet');
    setupDefaultMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('opens ADMIN_ROLES via tab click in WhatsAppFleetView and honors ?tab=roles query param', async () => {
    const { unmount } = render(<WhatsAppFleetView />);

    const adminTabBtn = screen.getByTestId('whatsapp-fleet-tab-ADMIN_ROLES');
    expect(screen.queryByTestId('fleet-roles-admin-tab')).not.toBeInTheDocument();

    fireEvent.click(adminTabBtn);
    await waitFor(() => expect(screen.getByTestId('fleet-roles-admin-tab')).toBeInTheDocument());
    await waitFor(() =>
      expect(screen.getByTestId(`fleet-role-row-${MASTER_DIGITS}`)).toBeInTheDocument()
    );
    unmount();

    window.history.replaceState({}, '', '/aicc-sanctum/linda/whatsapp-fleet?tab=roles');
    render(<WhatsAppFleetView />);
    await waitFor(() => expect(screen.getByTestId('fleet-roles-admin-tab')).toBeInTheDocument());
    await waitFor(() =>
      expect(screen.getByTestId(`fleet-role-row-${MASTER_DIGITS}`)).toBeInTheDocument()
    );
  });

  it('renders all 8 Nina campaign switches per SIM and enforces AEG-043-P MSISDN masking', async () => {
    render(<FleetRolesAdminTab />);
    await waitFor(() =>
      expect(screen.getByTestId(`fleet-role-row-${MASTER_DIGITS}`)).toBeInTheDocument()
    );

    const fleetPhones = [
      MASTER_DIGITS,
      HELPER_DIGITS,
      SERVANT_DIGITS,
      HUNTER_DIGITS,
      REVIEW_DIGITS,
    ];
    for (const phoneDigits of fleetPhones) {
      const row = screen.getByTestId(`fleet-role-row-${phoneDigits}`);
      const switches = within(row).getAllByRole('switch');
      expect(switches).toHaveLength(8);
      for (const feature of NINA_CAMPAIGN_FEATURES) {
        const sw = screen.getByTestId(`feature-switch-${phoneDigits}-${feature}`);
        expect(sw).toHaveAttribute('role', 'switch');
        expect(sw).toHaveAttribute('aria-checked');
      }
    }

    const bodyText = document.body.textContent ?? '';
    expect(bodyText).toContain('Slot #0');
    expect(bodyText).toContain('***0056');
    expect(bodyText).toContain('***6136');
    expect(bodyText).toContain('***3333');
    expect(bodyText).toContain('***4444');
    expect(bodyText).not.toContain('971505760056');
    expect(bodyText).not.toContain('971563616136');
    expect(bodyText).not.toContain('97150');
  });

  it('enforces locked/disabled states for Master, UNDER_REVIEW, non-Master override, HUNTER unmask, and allows SERVANT unmask toggle', async () => {
    render(<FleetRolesAdminTab />);
    await waitFor(() =>
      expect(screen.getByTestId(`fleet-role-row-${MASTER_DIGITS}`)).toBeInTheDocument()
    );

    // Master (SOVEREIGN_MASTER): all controls & 8 switches disabled
    expect(screen.getByTestId(`sim-approval-select-${MASTER_DIGITS}`)).toBeDisabled();
    expect(screen.getByTestId(`sim-tier-select-${MASTER_DIGITS}`)).toBeDisabled();
    expect(screen.getByTestId(`sim-preset-select-${MASTER_DIGITS}`)).toBeDisabled();
    for (const feature of NINA_CAMPAIGN_FEATURES) {
      const sw = screen.getByTestId(`feature-switch-${MASTER_DIGITS}-${feature}`);
      expect(sw).toBeDisabled();
      expect(sw).toHaveAttribute('aria-checked', 'true');
    }

    // Quarantined line (UNDER_REVIEW ***6136): all controls & 8 switches disabled
    expect(screen.getByTestId(`sim-approval-select-${REVIEW_DIGITS}`)).toBeDisabled();
    expect(screen.getByTestId(`sim-tier-select-${REVIEW_DIGITS}`)).toBeDisabled();
    expect(screen.getByTestId(`sim-preset-select-${REVIEW_DIGITS}`)).toBeDisabled();
    for (const feature of NINA_CAMPAIGN_FEATURES) {
      const sw = screen.getByTestId(`feature-switch-${REVIEW_DIGITS}-${feature}`);
      expect(sw).toBeDisabled();
      expect(sw).toHaveAttribute('aria-checked', 'false');
    }

    // Non-Master lines (MASTER_HELPER, SERVANT, HUNTER): FLEET_ADMIN_OVERRIDE disabled
    for (const phoneDigits of [HELPER_DIGITS, SERVANT_DIGITS, HUNTER_DIGITS]) {
      const overrideSwitch = screen.getByTestId(
        `feature-switch-${phoneDigits}-FLEET_ADMIN_OVERRIDE`
      );
      expect(overrideSwitch).toBeDisabled();
      expect(overrideSwitch).toHaveAttribute('aria-checked', 'false');
    }

    // HUNTER: OWNER_CONTACT_UNMASK is disabled & unchecked (AEG-043-P)
    const hunterUnmask = screen.getByTestId(`feature-switch-${HUNTER_DIGITS}-OWNER_CONTACT_UNMASK`);
    expect(hunterUnmask).toBeDisabled();
    expect(hunterUnmask).toHaveAttribute('aria-checked', 'false');

    // SERVANT: OWNER_CONTACT_UNMASK is enabled and explicitly toggleable
    const servantUnmask = screen.getByTestId(
      `feature-switch-${SERVANT_DIGITS}-OWNER_CONTACT_UNMASK`
    );
    expect(servantUnmask).toBeEnabled();
    expect(servantUnmask).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(servantUnmask);

    await waitFor(() => {
      expect(authFetchMock).toHaveBeenCalledWith(
        `/api/whatsapp/fleet/${SERVANT_DIGITS}/role`,
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ features: { OWNER_CONTACT_UNMASK: true } }),
        })
      );
    });
    await waitFor(() =>
      expect(
        screen.getByTestId(`feature-switch-${SERVANT_DIGITS}-OWNER_CONTACT_UNMASK`)
      ).toHaveAttribute('aria-checked', 'true')
    );
    expect(screen.getByTestId('fleet-roles-status-banner')).toHaveTextContent('***3333');
  });

  it('supports creating custom presets, prevents deleting system presets, deletes custom presets, and applies presets', async () => {
    render(<FleetRolesAdminTab />);
    await waitFor(() => expect(screen.getByTestId('fleet-roles-preset-panel')).toBeInTheDocument());

    // System preset has no delete button; custom preset does
    expect(screen.getByTestId('preset-card-preset-sys-servant')).toBeInTheDocument();
    expect(screen.queryByTestId('delete-preset-preset-sys-servant')).not.toBeInTheDocument();
    expect(screen.getByTestId('delete-preset-preset-custom-leasing')).toBeInTheDocument();

    // Create preset
    fireEvent.click(screen.getByTestId('create-preset-toggle-btn'));
    const form = screen.getByTestId('create-preset-form');
    fireEvent.change(within(form).getByLabelText('Preset name'), {
      target: { value: 'Weekend Nurture Servant' },
    });
    fireEvent.change(within(form).getByLabelText('Preset description'), {
      target: { value: 'Warm nurture + viewing only' },
    });
    fireEvent.submit(form);

    await waitFor(() => {
      expect(authFetchMock).toHaveBeenCalledWith(
        '/api/whatsapp/fleet/roles/presets',
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('"name":"Weekend Nurture Servant"'),
        })
      );
    });
    await waitFor(() => expect(screen.getByText('Weekend Nurture Servant')).toBeInTheDocument());

    // Delete custom preset
    fireEvent.click(screen.getByTestId('delete-preset-preset-custom-leasing'));
    await waitFor(() => {
      expect(authFetchMock).toHaveBeenCalledWith(
        '/api/whatsapp/fleet/roles/presets/preset-custom-leasing',
        expect.objectContaining({ method: 'DELETE' })
      );
    });
    await waitFor(() =>
      expect(screen.queryByTestId('preset-card-preset-custom-leasing')).not.toBeInTheDocument()
    );

    // Apply system preset to non-locked SERVANT line
    fireEvent.change(screen.getByTestId(`sim-preset-select-${SERVANT_DIGITS}`), {
      target: { value: 'preset-sys-servant' },
    });
    await waitFor(() => {
      expect(authFetchMock).toHaveBeenCalledWith(
        `/api/whatsapp/fleet/${SERVANT_DIGITS}/role`,
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ presetId: 'preset-sys-servant' }),
        })
      );
    });
  });

  it('applies live Socket.IO updates for whatsapp:fleet:roles:update and whatsapp:fleet:roles:presets:update', async () => {
    render(<FleetRolesAdminTab />);
    await waitFor(() =>
      expect(screen.getByTestId(`fleet-role-row-${HUNTER_DIGITS}`)).toBeInTheDocument()
    );

    emitSocket('connect', undefined);
    expect(screen.getByText('LIVE SYNC')).toBeInTheDocument();

    expect(screen.getByTestId(`feature-switch-${HUNTER_DIGITS}-VIEWING_SCHEDULER`)).toHaveAttribute(
      'aria-checked',
      'false'
    );

    const updatedHunter = makeSim({
      phoneDigits: HUNTER_DIGITS,
      maskedMsisdn: '***4444',
      displayName: 'External Hunter Line',
      roleTier: 'HUNTER',
      approvalStatus: 'APPROVED',
      isLocked: false,
      features: {
        ...DEFAULT_TIER_FEATURES.HUNTER,
        VIEWING_SCHEDULER: true,
      },
    });
    emitSocket('whatsapp:fleet:roles:update', { sim: updatedHunter });

    await waitFor(() =>
      expect(
        screen.getByTestId(`feature-switch-${HUNTER_DIGITS}-VIEWING_SCHEDULER`)
      ).toHaveAttribute('aria-checked', 'true')
    );
    expect(screen.getByTestId(`sim-approval-select-${HUNTER_DIGITS}`)).toHaveValue('APPROVED');

    const socketPreset = makePreset({
      id: 'preset-socket-1',
      name: 'Socket Synced Helper',
      roleTier: 'MASTER_HELPER',
      isSystem: false,
    });
    emitSocket('whatsapp:fleet:roles:presets:update', { presets: [socketPreset] });

    await waitFor(() =>
      expect(screen.getByTestId('preset-card-preset-socket-1')).toBeInTheDocument()
    );
    expect(screen.getByText('Socket Synced Helper')).toBeInTheDocument();
  });
});
