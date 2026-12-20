/**
 * @file viteProxy.fp.ts
 * @description Pure Vite dev-proxy configuration & resilient error/WS handlers (AEG-042, AEG-046).
 */
import type { HttpProxy, ProxyOptions } from 'vite';
import { resolveServicePort } from './shared/contracts/networkConfig.fp';

const TRANSIENT_PROXY_ERROR_CODES = new Set([
  'ECONNREFUSED',
  'ECONNABORTED',
  'ECONNRESET',
  'EPIPE',
]);

const RESTART_RETRY_AFTER_MS = 1000;
const RESTART_RETRY_AFTER_SECONDS = '1';
const RESTART_RESPONSE_BODY = JSON.stringify({
  status: 'restarting',
  retryAfterMs: RESTART_RETRY_AFTER_MS,
});

interface ErrnoLike {
  code?: unknown;
  errors?: unknown;
}

interface HttpServerResponseLike {
  headersSent?: boolean;
  writeHead: (statusCode: number, headers: Record<string, string>) => unknown;
  end: (chunk?: string) => unknown;
}

interface DestroyableSocketLike {
  destroyed?: boolean;
  destroy: () => unknown;
}

export function isTransientProxyError(err?: unknown): boolean {
  if (!err || typeof err !== 'object') {
    return false;
  }
  const record = err as ErrnoLike;
  if (typeof record.code === 'string' && TRANSIENT_PROXY_ERROR_CODES.has(record.code)) {
    return true;
  }
  if (Array.isArray(record.errors)) {
    return record.errors.some(inner => isTransientProxyError(inner));
  }
  return false;
}

function isHttpServerResponse(res: unknown): res is HttpServerResponseLike {
  return Boolean(
    res &&
    typeof res === 'object' &&
    'writeHead' in res &&
    typeof (res as { writeHead?: unknown }).writeHead === 'function'
  );
}

function isDestroyableSocket(res: unknown): res is DestroyableSocketLike {
  return Boolean(
    res &&
    typeof res === 'object' &&
    'destroy' in res &&
    typeof (res as { destroy?: unknown }).destroy === 'function'
  );
}

function formatErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  return String(err);
}

export function resolveProxyTarget(apiPortEnv?: string): string {
  const port = resolveServicePort('server', apiPortEnv);
  return `http://127.0.0.1:${port}`;
}

export function attachSafeProxyHandlers(proxy: HttpProxy.Server, label: string): void {
  const existingErrorListeners =
    typeof proxy.rawListeners === 'function' ? proxy.rawListeners('error') : [];
  if (typeof proxy.removeAllListeners === 'function') {
    proxy.removeAllListeners('error');
    proxy.removeAllListeners('proxyReqWs');
    proxy.removeAllListeners('open');
  }

  proxy.on('error', (err, req, res) => {
    if (isTransientProxyError(err)) {
      if (isHttpServerResponse(res)) {
        if (label === '/api' && !res.headersSent) {
          res.writeHead(503, {
            'Content-Type': 'application/json',
            'Retry-After': RESTART_RETRY_AFTER_SECONDS,
            'Cache-Control': 'no-store',
          });
          res.end(RESTART_RESPONSE_BODY);
        }
        return;
      }

      if (isDestroyableSocket(res) && !res.destroyed) {
        res.destroy();
      }
      return;
    }

    if (existingErrorListeners.length > 0) {
      for (const listener of existingErrorListeners) {
        (listener as (...args: unknown[]) => void).call(proxy, err, req, res);
      }
      return;
    }

    console.error(`[vite-proxy:${label}] proxy error:`, formatErrorMessage(err));

    if (isHttpServerResponse(res)) {
      if (label === '/api' && !res.headersSent) {
        res.writeHead(503, {
          'Content-Type': 'application/json',
          'Retry-After': RESTART_RETRY_AFTER_SECONDS,
          'Cache-Control': 'no-store',
        });
        res.end(RESTART_RESPONSE_BODY);
      }
      return;
    }

    if (isDestroyableSocket(res) && !res.destroyed) {
      res.destroy();
    }
  });

  proxy.on('proxyReqWs', (_proxyReq, _req, socket) => {
    socket.on('error', (err: NodeJS.ErrnoException) => {
      if (isTransientProxyError(err)) return;
      console.warn(`[vite-proxy:${label}] ws socket error: ${err?.code || err?.message}`);
    });
  });

  proxy.on('open', proxySocket => {
    proxySocket.on('error', (err: NodeJS.ErrnoException) => {
      if (isTransientProxyError(err)) return;
      console.warn(`[vite-proxy:${label}] upstream socket error: ${err?.code || err?.message}`);
    });
  });
}

export function createViteProxyConfig(apiPortEnv?: string): Record<string, ProxyOptions> {
  const target = resolveProxyTarget(apiPortEnv);
  return {
    '/socket.io': {
      target,
      changeOrigin: true,
      ws: true,
      timeout: 0,
      proxyTimeout: 0,
      configure: proxy => attachSafeProxyHandlers(proxy, '/socket.io'),
    },
    '/api': {
      target,
      changeOrigin: true,
      ws: true,
      configure: proxy => attachSafeProxyHandlers(proxy, '/api'),
    },
    '/uploads': {
      target,
      changeOrigin: true,
      configure: proxy => attachSafeProxyHandlers(proxy, '/uploads'),
    },
  };
}
