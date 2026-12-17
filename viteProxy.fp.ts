/**
 * @file viteProxy.fp.ts
 * @description Shared Vite dev-proxy error & WebSocket disconnect handlers (AEG-042).
 */
import type { HttpProxy } from 'vite';

function isBenignDisconnect(err?: NodeJS.ErrnoException): boolean {
  return err?.code === 'ECONNABORTED' || err?.code === 'ECONNRESET';
}

function isTransientProxyError(
  err?: NodeJS.ErrnoException & { errors?: NodeJS.ErrnoException[] }
): boolean {
  if (!err) return false;
  return (
    isBenignDisconnect(err) ||
    err.code === 'ECONNREFUSED' ||
    err.name === 'AggregateError' ||
    (Array.isArray(err.errors) && err.errors.some(e => e && e.code === 'ECONNREFUSED'))
  );
}

export function attachSafeProxyHandlers(proxy: HttpProxy.Server, label: string): void {
  proxy.on('error', (err: NodeJS.ErrnoException) => {
    if (isBenignDisconnect(err)) return;
    console.error(`[vite-proxy:${label}] proxy error:`, err.message);
  });

  proxy.on('proxyReqWs', (_proxyReq, _req, socket) => {
    socket.on('error', (err: NodeJS.ErrnoException) => {
      if (isBenignDisconnect(err)) return;
      console.warn(`[vite-proxy:${label}] ws socket error: ${err?.code || err?.message}`);
    });
  });

  proxy.on('open', proxySocket => {
    proxySocket.on('error', (err: NodeJS.ErrnoException) => {
      if (isBenignDisconnect(err)) return;
      console.warn(`[vite-proxy:${label}] upstream socket error: ${err?.code || err?.message}`);
    });
  });

  const origEmit = proxy.emit.bind(proxy);
  proxy.emit = (event, ...args) => {
    if (event === 'error') {
      const [err] = args as [NodeJS.ErrnoException & { errors?: NodeJS.ErrnoException[] }];
      if (isTransientProxyError(err)) {
        return true;
      }
    }
    return origEmit(event, ...args);
  };
}
