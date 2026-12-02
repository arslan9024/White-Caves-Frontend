import React from 'react';

export function debounce<T extends (...args: unknown[]) => unknown>(func: T, wait: number) {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(func: T, limit: number) {
  let inThrottle = false;
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function prefetchImage(src: string) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function prefetchImages(sources: string[]) {
  return Promise.allSettled(sources.map(prefetchImage));
}

export async function measurePerformance<T>(_name: string, fn: () => Promise<T> | T): Promise<T> {
  const start = performance.now();
  const result = await fn();
  const end = performance.now();

  return result;
}

export function reportWebVitals(onPerfEntry?: (metric: unknown) => void) {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    import('web-vitals')
      .then((wv: Record<string, any>) => {
        wv.onCLS?.(onPerfEntry);
        wv.onINP?.(onPerfEntry);
        wv.onFCP?.(onPerfEntry);
        wv.onLCP?.(onPerfEntry);
        wv.onTTFB?.(onPerfEntry);
      })
      .catch(() => {});
  }
}

export function lazyLoadComponent<P extends object>(
  importFn: () => Promise<{ default: React.ComponentType<P> }>,
  fallback: React.ReactNode = null
) {
  const LazyComponent = React.lazy(importFn);
  return function LazyWrapper(props: P) {
    return (
      <React.Suspense fallback={fallback || <div className="loading-placeholder" />}>
        <LazyComponent {...(props as any)} />
      </React.Suspense>
    );
  };
}

export function useIntersectionObserver(
  options: { once?: boolean; rootMargin?: string; threshold?: number | number[] } = {}
) {
  const [isIntersecting, setIsIntersecting] = React.useState(false);
  const [hasIntersected, setHasIntersected] = React.useState(false);
  const ref = React.useRef(null);

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasIntersected(true);
          if (options.once) {
            observer.disconnect();
          }
        }
      },
      {
        rootMargin: options.rootMargin || '50px',
        threshold: options.threshold || 0.1,
      }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [options.rootMargin, options.threshold, options.once]);

  return { ref, isIntersecting, hasIntersected };
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = React.useState(() => window.matchMedia(query).matches);

  React.useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [query]);

  return matches;
}
