import React, { Suspense, lazy, useEffect, useMemo, useState, type ComponentType } from 'react';

export interface ResponsiveLazyViewProps<
  P extends Record<string, unknown> = Record<string, unknown>,
> {
  readonly desktopLoader: () => Promise<{ default: ComponentType<P> }>;
  readonly mobileLoader: () => Promise<{ default: ComponentType<P> }>;
  readonly componentProps?: P;
  readonly breakpointPx?: number;
  readonly fallback?: React.ReactNode;
}

const DEFAULT_BREAKPOINT_PX = 768;

/**
 * 1.0 Viewport-aware React.lazy code-splitting wrapper.
 * Ensures mobile viewports only fetch the mobile chunk and desktop viewports
 * only fetch the desktop chunk.
 */
export function ResponsiveLazyView<P extends Record<string, unknown> = Record<string, unknown>>({
  desktopLoader,
  mobileLoader,
  componentProps,
  breakpointPx = DEFAULT_BREAKPOINT_PX,
  fallback = null,
}: ResponsiveLazyViewProps<P>): React.ReactElement {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    return window.matchMedia(`(min-width: ${breakpointPx}px)`).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mql = window.matchMedia(`(min-width: ${breakpointPx}px)`);
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    setIsDesktop(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [breakpointPx]);

  const DesktopComponent = useMemo(() => lazy(desktopLoader), [desktopLoader]);
  const MobileComponent = useMemo(() => lazy(mobileLoader), [mobileLoader]);

  const ActiveComponent = (isDesktop
    ? DesktopComponent
    : MobileComponent) as unknown as ComponentType<Record<string, unknown>>;
  const resolvedProps: Record<string, unknown> = componentProps ?? {};

  return (
    <Suspense fallback={fallback}>
      <ActiveComponent {...resolvedProps} />
    </Suspense>
  );
}
