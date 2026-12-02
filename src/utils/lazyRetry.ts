import { lazy, ComponentType } from 'react';

const CHUNK_RELOAD_KEY = 'wc_chunk_reload';

const isChunkLoadError = (error: unknown): boolean => {
  const msg = error instanceof Error ? error.message : String(error);
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('Loading chunk') ||
    msg.includes('Loading CSS chunk')
  );
};

const retryPromise = <R>(
  fn: () => Promise<R>,
  retriesLeft: number = 3,
  interval: number = 1000
): Promise<R> => {
  return fn()
    .then(result => {
      try {
        if (typeof window !== 'undefined' && window.sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
          window.sessionStorage.removeItem(CHUNK_RELOAD_KEY);
        }
      } catch {
        // Ignore storage errors in restricted contexts
      }
      return result;
    })
    .catch(error => {
      if (retriesLeft <= 1) {
        if (typeof window !== 'undefined' && isChunkLoadError(error)) {
          try {
            if (window.sessionStorage.getItem(CHUNK_RELOAD_KEY) !== '1') {
              window.sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
              window.location.reload();
              return new Promise<R>(() => {});
            }
          } catch {
            // Fall through and throw error
          }
        }
        throw error;
      }
      return new Promise<R>(resolve => {
        setTimeout(() => {
          resolve(retryPromise(fn, retriesLeft - 1, interval));
        }, interval);
      });
    });
};

export const lazyRetry = <T extends ComponentType<any>>(
  componentImport: () => Promise<{ default: T }>,
  retriesLeft: number = 3,
  interval: number = 1000
) => {
  return lazy(() => retryPromise(componentImport, retriesLeft, interval));
};
