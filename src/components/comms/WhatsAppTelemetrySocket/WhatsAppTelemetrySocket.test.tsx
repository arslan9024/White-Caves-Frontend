import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { WhatsAppTelemetrySocket } from './WhatsAppTelemetrySocket';

describe('WhatsAppTelemetrySocket Component', () => {
  it('renders WhatsApp telemetry stream and connection metrics', () => {
    render(<WhatsAppTelemetrySocket />);
    expect(screen.getByTestId('whatsapp-telemetry-socket')).toBeDefined();
    expect(screen.getByText(/Live Message Feed/i)).toBeDefined();
    expect(screen.getByText('84.9%')).toBeDefined();
  });
});
