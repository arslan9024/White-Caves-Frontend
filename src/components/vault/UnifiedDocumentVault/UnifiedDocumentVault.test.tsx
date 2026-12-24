import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UnifiedDocumentVault } from './UnifiedDocumentVault';
import { INITIAL_VAULT_DOCUMENTS } from './documentVault.data';

describe('UnifiedDocumentVault', () => {
  it('filters documents by category and search query', () => {
    render(<UnifiedDocumentVault documents={INITIAL_VAULT_DOCUMENTS} />);

    fireEvent.click(screen.getByTestId('vault-cat-ejari'));
    expect(screen.getByTestId('vault-doc-doc-02')).toBeTruthy();
    expect(screen.queryByTestId('vault-doc-doc-01')).toBeNull();

    fireEvent.click(screen.getByTestId('vault-cat-all'));
    fireEvent.change(screen.getByTestId('vault-search-input'), {
      target: { value: 'OQOOD-77821' },
    });
    expect(screen.getByTestId('vault-doc-doc-03')).toBeTruthy();
    expect(screen.queryByTestId('vault-doc-doc-02')).toBeNull();
  });

  it('invokes onSelectDocument when clicking view/download', () => {
    const onSelectDocument = vi.fn();
    render(
      <UnifiedDocumentVault
        documents={INITIAL_VAULT_DOCUMENTS}
        onSelectDocument={onSelectDocument}
      />
    );

    fireEvent.click(screen.getByTestId('vault-download-doc-01'));
    expect(onSelectDocument).toHaveBeenCalledWith(INITIAL_VAULT_DOCUMENTS[0]);
  });
});
