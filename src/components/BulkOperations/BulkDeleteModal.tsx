import React, { useEffect, useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import './BulkStatusModal.css';

interface BulkDeleteModalProps {
  isOpen: boolean;
  propertyCount: number;
  onConfirm: () => void;
  onCancel: () => void;
}

const BulkDeleteModal: React.FC<BulkDeleteModalProps> = ({
  isOpen,
  propertyCount,
  onConfirm,
  onCancel,
}) => {
  const [confirmationText, setConfirmationText] = useState('');
  const requiredText = 'DELETE';

  const handleConfirm = () => {
    if (confirmationText === requiredText) {
      onConfirm();
      setConfirmationText('');
    }
  };

  const handleCancel = () => {
    setConfirmationText('');
    onCancel();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div
        className="bulk-delete-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-delete-modal-title"
      >
        <div className="modal-header">
          <h2 id="bulk-delete-modal-title">Delete Properties</h2>
          <button type="button" className="modal-close" onClick={handleCancel} aria-label="Close">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <div className="delete-warning">
            <AlertTriangle size={20} aria-hidden="true" />
            <div>
              <p className="delete-warning-title">Warning: This action cannot be undone</p>
              <p className="delete-warning-text">
                You are about to permanently delete <strong>{propertyCount}</strong> properties.
                This will remove all associated data including offers, contracts, and viewing
                history.
              </p>
            </div>
          </div>

          <p className="modal-description delete-confirm-prompt">
            To confirm, type <strong>{requiredText}</strong> in the field below:
          </p>

          <div className="delete-confirmation">
            <label htmlFor="bulk-delete-confirm-input" className="sr-only">
              Type DELETE to confirm
            </label>
            <input
              id="bulk-delete-confirm-input"
              type="text"
              placeholder={`Type "${requiredText}" to confirm`}
              value={confirmationText}
              onChange={e => setConfirmationText(e.target.value)}
            />
          </div>

          <p className="delete-recovery-note">
            Properties will be soft-deleted and can be recovered from trash within 30 days.
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-cancel" onClick={handleCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-confirm btn-delete"
            onClick={handleConfirm}
            disabled={confirmationText !== requiredText}
          >
            Delete Properties
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkDeleteModal;
