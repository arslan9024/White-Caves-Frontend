import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { ChatSentimentAnalyzer } from './ChatSentimentAnalyzer';

describe('ChatSentimentAnalyzer Component', () => {
  it('renders chat sentiment analyzer and client sentiment indices', () => {
    render(<ChatSentimentAnalyzer />);
    expect(screen.getByTestId('chat-sentiment-analyzer')).toBeDefined();
    expect(screen.getByText(/Chat Sentiment Analyzer/i)).toBeDefined();
  });
});
