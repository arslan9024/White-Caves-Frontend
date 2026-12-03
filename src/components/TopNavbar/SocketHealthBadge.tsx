import React, { FC, useEffect, useState } from 'react';
import socketService, { SocketStatus } from '../../services/socketService';
import { PORTS } from '../../../shared/contracts/ports.config';

export const SocketHealthBadge: FC = () => {
  const [status, setStatus] = useState<SocketStatus>(() => socketService.getStatus());

  useEffect(() => {
    return socketService.onStatusChange(setStatus);
  }, []);

  const isConnected = status === 'connected';
  const isConnecting = status === 'connecting';

  const dotColor = isConnected ? '#10B981' : isConnecting ? '#F59E0B' : '#E31E24';
  const label = isConnected ? `Live :${PORTS.SERVER}` : isConnecting ? 'Syncing…' : 'Offline';

  return (
    <span
      data-testid="socket-health-badge"
      title={`Socket.IO (:${PORTS.SERVER}): ${status}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '3px 8px',
        borderRadius: '9999px',
        fontSize: '11px',
        fontWeight: 600,
        background: 'rgba(15, 23, 42, 0.75)',
        color: '#FFFFFF',
        border: `1px solid ${dotColor}44`,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <span
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          backgroundColor: dotColor,
        }}
      />
      <span>{label}</span>
    </span>
  );
};
