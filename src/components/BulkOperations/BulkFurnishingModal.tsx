import React, { useEffect, useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { BULK_FURNISHING_OPTIONS } from './BulkOperations.constants';
import './BulkStatusModal.css';

interface BulkFurnishingModalProps {
  isOpen: boolean;
  propertyCount: number;
  onConfirm: (furnishing: string) => void;
  onCancel: () => void;
}

const BulkFurnishingModal: React.FC<BulkFurnishingModalProps> = ({
  isOpen,
  propertyCount,
  onConfirm,
  onCancel,
}) => {
  const [selectedFurnishing, setSelectedFurnishing] = useState('');

  const handleConfirm = () => {
    if (selectedFurnishing) {
      onConfirm(selectedFurnishing);
      setSelectedFurnishing('');
    }
  };

  const handleCancel = () => {
    setSelectedFurnishing('');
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
        className="bulk-furnishing-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-furnishing-modal-title"
      >
        <div className="modal-header">
          <h2 id="bulk-furnishing-modal-title">Update Furnishing Type</h2>
          <button type="button" className="modal-close" onClick={handleCancel} aria-label="Close">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-description">
            You are about to update furnishing type for <strong>{propertyCount}</strong> properties.
            Please select the new furnishing type:
          </p>

          <div className="status-grid">
            {BULK_FURNISHING_OPTIONS.map(type => (
              <button
                type="button"
                key={type.value}
                className={`status-option ${selectedFurnishing === type.value ? 'selected' : ''}`}
                onClick={() => setSelectedFurnishing(type.value)}
              >
                <span>{type.label}</span>
              </button>
            ))}
          </div>

          {selectedFurnishing && (
            <div className="status-preview">
              <AlertCircle size={16} aria-hidden="true" />
              <p>
                Will update all {propertyCount} properties to{' '}
                <strong>
                  {BULK_FURNISHING_OPTIONS.find(t => t.value === selectedFurnishing)?.label}
                </strong>
              </p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={handleCancel}>
            Cancel
          </button>
          <button className="btn-confirm" onClick={handleConfirm} disabled={!selectedFurnishing}>
            Update Furnishing
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkFurnishingModal;
