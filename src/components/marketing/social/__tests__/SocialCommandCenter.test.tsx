import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SocialCommandCenter } from '../SocialCommandCenter';

describe('SocialCommandCenter (Floor 02 AI Social Pulse)', () => {
  it('renders ReelsBatchStudio by default and generates batch scripts', () => {
    render(<SocialCommandCenter />);
    expect(screen.getByTestId('social-command-center')).toBeTruthy();
    expect(screen.getByTestId('reels-batch-studio')).toBeTruthy();

    const generateBtn = screen.getByRole('button', { name: /Generate 3 Scripts/i });
    fireEvent.click(generateBtn);
    expect(screen.getByText(/UTM: wc_instagram_victoria/i)).toBeTruthy();
  });

  it('switches to ROAS & Commission tab and displays attribution metrics', () => {
    render(<SocialCommandCenter />);
    fireEvent.click(screen.getByRole('button', { name: /ROAS & Commission/i }));
    expect(screen.getByTestId('social-roi-attribution-card')).toBeTruthy();
    expect(screen.getByText(/WhatsApp Linda Leads/i)).toBeTruthy();
  });
});
