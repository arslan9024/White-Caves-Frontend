import React from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { PageTransitionProps } from './App.config';
import { PageTransition } from './PageTransition';
function getShellTransitionKey(pathname: string): string {
  if (
    pathname.startsWith('/dashboard/server-status') ||
    pathname.startsWith('/server-status') ||
    pathname.startsWith('/status-server')
  ) {
    return '/dashboard/server-status';
  }
  if (pathname.startsWith('/dashboard')) {
    return '/dashboard';
  }
  return pathname;
}

export function LocationKeyWrapper({ children }: PageTransitionProps): React.JSX.Element {
  const location = useLocation();
  const transitionKey = getShellTransitionKey(location.pathname);
  return (
    <AnimatePresence mode="wait">
      <PageTransition key={transitionKey}>{children}</PageTransition>
    </AnimatePresence>
  );
}
