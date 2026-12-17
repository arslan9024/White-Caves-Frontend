import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ExpenseClaimForm } from './ExpenseClaimForm';

describe('ExpenseClaimForm', () => {
  it('renders the bilingual-safe form and validates an incomplete draft', () => {
    render(<ExpenseClaimForm />);

    fireEvent.click(screen.getByRole('button', { name: 'Submit claim' }));

    expect(screen.getAllByRole('alert').length).toBeGreaterThan(0);
  });

  it('calls onValidated for a complete draft', () => {
    const onSubmit = vi.fn();
    render(<ExpenseClaimForm onSubmit={onSubmit} />);

    fireEvent.change(screen.getByRole('textbox', { name: 'Claimant name' }), {
      target: { value: 'employee-123' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: 'Department' }), {
      target: { value: 'Sales' },
    });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Amount' }), {
      target: { value: '125.50' },
    });
    fireEvent.change(screen.getByLabelText('Date incurred'), { target: { value: '2026-09-06' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Description' }), {
      target: { value: 'Client taxi fare' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit claim' }));

    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('allows adding a second line item', () => {
    render(<ExpenseClaimForm />);
    expect(screen.getAllByTestId(/^line-item-/)).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Add line item' }));
    expect(screen.getAllByTestId(/^line-item-/)).toHaveLength(2);
  });
});
