import { EventEmitter } from 'node:events';
import type http from 'node:http';
import type net from 'node:net';
import type { HttpProxy } from 'vite';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CANONICAL_PORTS } from '../../../shared/contracts/ports.constants';
import {
  attachSafeProxyHandlers,
  createViteProxyConfig,
  resolveProxyTarget,
} from '../../../viteProxy.fp';

function createErrno(code: string, message = `mock ${code}`): NodeJS.ErrnoException {
  return Object.assign(new Error(message), { code });
}

function createMockServerResponse(headersSent = false) {
  const writeHead = vi.fn();
  const end = vi.fn();
  return {
    headersSent,
    writeHead,
    end,
  } as unknown as http.ServerResponse & {
    writeHead: ReturnType<typeof vi.fn>;
    end: ReturnType<typeof vi.fn>;
  };
}

function createMockSocket(destroyed = false) {
  const emitter = new EventEmitter();
  const destroy = vi.fn();
  return Object.assign(emitter, {
    destroyed,
    destroy,
  }) as unknown as net.Socket & EventEmitter & { destroy: ReturnType<typeof vi.fn> };
}

describe('viteProxy.fp', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('resolveProxyTarget', () => {
    it('defaults to http://127.0.0.1:<CANONICAL_PORTS.server>', () => {
      expect(resolveProxyTarget()).toBe(`http://127.0.0.1:${CANONICAL_PORTS.server}`);
      expect(resolveProxyTarget(undefined)).toBe(`http://127.0.0.1:${CANONICAL_PORTS.server}`);
    });

    it('honors a valid API_PORT override', () => {
      expect(resolveProxyTarget('5055')).toBe('http://127.0.0.1:5055');
    });

    it('rejects invalid ports and falls back to CANONICAL_PORTS.server', () => {
      const expected = `http://127.0.0.1:${CANONICAL_PORTS.server}`;
      expect(resolveProxyTarget('')).toBe(expected);
      expect(resolveProxyTarget('invalid')).toBe(expected);
      expect(resolveProxyTarget('0')).toBe(expected);
      expect(resolveProxyTarget('-1')).toBe(expected);
      expect(resolveProxyTarget('70000')).toBe(expected);
    });
  });

  describe('createViteProxyConfig', () => {
    it('configures /socket.io, /api, and /uploads with IPv4 canonical target', () => {
      const proxyConfig = createViteProxyConfig();
      const expectedTarget = `http://127.0.0.1:${CANONICAL_PORTS.server}`;

      expect(Object.keys(proxyConfig)).toEqual(['/socket.io', '/api', '/uploads']);
      expect(proxyConfig['/socket.io']).toMatchObject({
        target: expectedTarget,
        changeOrigin: true,
        ws: true,
        timeout: 0,
        proxyTimeout: 0,
      });
      expect(proxyConfig['/api']).toMatchObject({
        target: expectedTarget,
        changeOrigin: true,
        ws: true,
      });
      expect(proxyConfig['/uploads']).toMatchObject({
        target: expectedTarget,
        changeOrigin: true,
      });
      expect(typeof proxyConfig['/socket.io'].configure).toBe('function');
      expect(typeof proxyConfig['/api'].configure).toBe('function');
      expect(typeof proxyConfig['/uploads'].configure).toBe('function');
    });

    it('uses provided apiPortEnv override across all proxy routes', () => {
      const proxyConfig = createViteProxyConfig('5100');
      expect(proxyConfig['/api'].target).toBe('http://127.0.0.1:5100');
      expect(proxyConfig['/socket.io'].target).toBe('http://127.0.0.1:5100');
      expect(proxyConfig['/uploads'].target).toBe('http://127.0.0.1:5100');
    });
  });

  describe('attachSafeProxyHandlers', () => {
    it.each([
      ['ECONNREFUSED', createErrno('ECONNREFUSED')],
      ['ECONNABORTED', createErrno('ECONNABORTED')],
      ['EPIPE', createErrno('EPIPE')],
      ['ECONNRESET', createErrno('ECONNRESET')],
      [
        'AggregateError([ECONNREFUSED])',
        new AggregateError([createErrno('ECONNREFUSED')], 'connect failed'),
      ],
    ])(
      'returns HTTP 503 restarting JSON on /api %s without throwing or noisy stack traces',
      (_name, err) => {
        const proxy = new EventEmitter() as unknown as HttpProxy.Server;
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        attachSafeProxyHandlers(proxy, '/api');

        const res = createMockServerResponse(false);
        const req = {} as http.IncomingMessage;

        expect(() => {
          (proxy as unknown as EventEmitter).emit('error', err, req, res);
        }).not.toThrow();

        expect(errorSpy).not.toHaveBeenCalled();
        expect(res.writeHead).toHaveBeenCalledWith(503, {
          'Content-Type': 'application/json',
          'Retry-After': '1',
          'Cache-Control': 'no-store',
        });
        expect(res.end).toHaveBeenCalledWith(
          JSON.stringify({ status: 'restarting', retryAfterMs: 1000 })
        );
      }
    );

    it('does not write 503 when /api response headers were already sent', () => {
      const proxy = new EventEmitter() as unknown as HttpProxy.Server;
      attachSafeProxyHandlers(proxy, '/api');

      const res = createMockServerResponse(true);
      (proxy as unknown as EventEmitter).emit(
        'error',
        createErrno('ECONNREFUSED'),
        {} as http.IncomingMessage,
        res
      );

      expect(res.writeHead).not.toHaveBeenCalled();
      expect(res.end).not.toHaveBeenCalled();
    });

    it('destroys a net.Socket res on proxy error when not already destroyed', () => {
      const proxy = new EventEmitter() as unknown as HttpProxy.Server;
      attachSafeProxyHandlers(proxy, '/socket.io');

      const socketRes = createMockSocket(false);
      (proxy as unknown as EventEmitter).emit(
        'error',
        createErrno('ECONNREFUSED'),
        {} as http.IncomingMessage,
        socketRes
      );

      expect(socketRes.destroy).toHaveBeenCalledTimes(1);
    });

    it.each(['ECONNRESET', 'EPIPE', 'ECONNREFUSED', 'ECONNABORTED'])(
      'suppresses %s on proxyReqWs and open sockets without throwing or warning',
      code => {
        const proxy = new EventEmitter() as unknown as HttpProxy.Server;
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
        attachSafeProxyHandlers(proxy, '/socket.io');

        const wsSocket = createMockSocket();
        const upstreamSocket = createMockSocket();

        (proxy as unknown as EventEmitter).emit(
          'proxyReqWs',
          {} as http.ClientRequest,
          {} as http.IncomingMessage,
          wsSocket
        );
        (proxy as unknown as EventEmitter).emit('open', upstreamSocket);

        expect(() => {
          wsSocket.emit('error', createErrno(code));
          upstreamSocket.emit('error', createErrno(code));
        }).not.toThrow();

        expect(warnSpy).not.toHaveBeenCalled();
      }
    );
  });
});
