import React from 'react';
import { sanitizeStatusLogMessage } from './bottomStatusBar.fp';
import './BottomStatusBar.css';

export interface BottomStatusBarProps {
  statusMessage?: string;
  roleLabel?: string;
  dir?: 'ltr' | 'rtl';
}

export const BottomStatusBar: React.FC<BottomStatusBarProps> = ({
  statusMessage = 'System operational · AEG-043-P privacy masking active',
  roleLabel = 'AEGIS V6.0',
  dir,
}) => {
  const resolvedDir =
    dir ??
    (typeof document !== 'undefined' && document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr');

  const safeMessage = sanitizeStatusLogMessage(statusMessage);

  return (
    <footer
      className="bottom-status-bar"
      data-testid="bottom-status-bar"
      dir={resolvedDir}
      role="status"
      aria-live="polite"
    >
      <div className="bottom-status-bar__left">
        <span className="bottom-status-bar__indicator" aria-hidden="true" />
        <span className="bottom-status-bar__label">White Caves Live</span>
        <span className="bottom-status-bar__message">{safeMessage}</span>
      </div>
      <div className="bottom-status-bar__right">
        <span className="bottom-status-bar__badge">{roleLabel}</span>
      </div>
    </footer>
  );
};

export default BottomStatusBar;
