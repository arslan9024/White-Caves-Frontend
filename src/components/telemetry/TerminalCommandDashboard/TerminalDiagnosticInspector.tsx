import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { maskSensitiveJson } from './terminalCommandDashboard.fp';

interface TerminalDiagnosticInspectorProps {
  payload: unknown;
  onClose: () => void;
}

export const TerminalDiagnosticInspector: React.FC<TerminalDiagnosticInspectorProps> = ({
  payload,
  onClose,
}) => (
  <div
    style={{
      borderTop: '1px solid #1E293B',
      padding: '10px 14px',
      backgroundColor: '#020617',
      maxHeight: '180px',
      overflowY: 'auto',
    }}
  >
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: 6,
        fontSize: '12px',
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <ShieldAlert size={14} color="#E31E24" /> Masked JSON / Diagnostic Inspector
      </span>
      <button
        type="button"
        onClick={onClose}
        style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
      >
        Close
      </button>
    </div>
    <pre style={{ margin: 0, fontSize: '11px', color: '#CBD5E1' }}>
      {maskSensitiveJson(payload as Record<string, unknown> | undefined)}
    </pre>
  </div>
);
