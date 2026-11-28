import { afterEach, describe, expect, it, vi } from 'vitest';
import { safeStorage } from '../../../utils/safeStorage';
import {
  buildAgentAuthHeaders,
  dispatchRemoteAgentTask,
  fetchAgentTelemetry,
} from './zoeAgenticWorkflow';

describe('zoeAgenticWorkflow remote /api/ai/agents helpers', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('builds Authorization Bearer header only when safeStorage token is non-empty', () => {
    const getSpy = vi.spyOn(safeStorage, 'get');

    getSpy.mockReturnValueOnce('jwt-token-123');
    expect(buildAgentAuthHeaders(true)).toEqual({
      'Content-Type': 'application/json',
      Authorization: 'Bearer jwt-token-123',
    });

    getSpy.mockReturnValueOnce('   ');
    expect(buildAgentAuthHeaders(false)).toEqual({});
  });

  it('sends Bearer token and credentials: include on dispatchRemoteAgentTask', async () => {
    vi.spyOn(safeStorage, 'get').mockReturnValue('test-bearer-token');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true, telemetry: { 'DEPT-08': { tasksExecuted: 2 } } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const res = await dispatchRemoteAgentTask(
      'DEPT-08',
      'send_campaign',
      { campaignId: 'cmp-1' },
      'http://localhost:5001'
    );

    expect(res.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:5001/api/ai/agents/dispatch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-bearer-token',
      },
      credentials: 'include',
      body: JSON.stringify({
        deptCode: 'DEPT-08',
        taskType: 'send_campaign',
        payload: { campaignId: 'cmp-1' },
      }),
    });
  });

  it('returns structured { ok: false, error } without throwing on non-ok or non-JSON dispatch errors', async () => {
    vi.spyOn(safeStorage, 'get').mockReturnValue(null);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response('<html>502 Bad Gateway</html>', {
          status: 502,
          statusText: 'Bad Gateway',
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: false, error: 'No token provided' }), {
          status: 401,
          statusText: 'Unauthorized',
        })
      );
    vi.stubGlobal('fetch', fetchMock);

    const htmlErr = await dispatchRemoteAgentTask('DEPT-08', 'send_campaign', {});
    expect(htmlErr).toEqual({
      ok: false,
      error: '<html>502 Bad Gateway</html>',
      telemetry: undefined,
      allTelemetry: undefined,
    });

    const jsonErr = await dispatchRemoteAgentTask('DEPT-08', 'send_campaign', {});
    expect(jsonErr).toEqual({
      ok: false,
      error: 'No token provided',
      telemetry: undefined,
      allTelemetry: undefined,
    });
  });

  it('sends Bearer token, credentials: include, and handles !response.ok in fetchAgentTelemetry', async () => {
    vi.spyOn(safeStorage, 'get').mockReturnValue('telemetry-token');
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            telemetry: {
              'DEPT-08': {
                tasksExecuted: 4,
                tasksFailed: 0,
                avgLatencyMs: 12.5,
                lastExecutedAt: '2026-11-28T18:00:00.000Z',
                activeSlots: 0,
                maxConcurrentSlots: 5,
              },
            },
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response('Unauthorized', { status: 401, statusText: 'Unauthorized' })
      );
    vi.stubGlobal('fetch', fetchMock);

    const okRes = await fetchAgentTelemetry('http://localhost:5001');
    expect(okRes.ok).toBe(true);
    expect(okRes.telemetry?.['DEPT-08']?.tasksExecuted).toBe(4);
    expect(fetchMock).toHaveBeenNthCalledWith(1, 'http://localhost:5001/api/ai/agents/telemetry', {
      method: 'GET',
      headers: { Authorization: 'Bearer telemetry-token' },
      credentials: 'include',
    });

    const errRes = await fetchAgentTelemetry();
    expect(errRes).toEqual({
      ok: false,
      error: 'Unauthorized',
    });
  });
});
