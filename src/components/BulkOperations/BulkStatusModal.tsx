import React, { useEffect, useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { BULK_STATUS_OPTIONS } from './BulkOperations.constants';
import './BulkStatusModal.css';

interface BulkStatusModalProps {
  isOpen: boolean;
  propertyCount: number;
  onConfirm: (status: string) => void;
  onCancel: () => void;
}

const BulkStatusModal: React.FC<BulkStatusModalProps> = ({
  isOpen,
  propertyCount,
  onConfirm,
  onCancel,
}) => {
  const [selectedStatus, setSelectedStatus] = useState('');

  const handleConfirm = () => {
    if (selectedStatus) {
      onConfirm(selectedStatus);
      setSelectedStatus('');
    }
  };

  const handleCancel = () => {
    setSelectedStatus('');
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
        className="bulk-status-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-status-modal-title"
      >
        <div className="modal-header">
          <h2 id="bulk-status-modal-title">Update Property Status</h2>
          <button type="button" className="modal-close" onClick={handleCancel} aria-label="Close">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-description">
            You are about to update the status for <strong>{propertyCount}</strong> properties.
            Please select the new status:
          </p>

          <div className="status-grid">
            {BULK_STATUS_OPTIONS.map(status => (
              <button
                type="button"
                key={status.value}
                className={`status-option ${selectedStatus === status.value ? 'selected' : ''}`}
                onClick={() => setSelectedStatus(status.value)}
              >
                <div className={`status-color ${status.dotClass}`}></div>
                <span>{status.label}</span>
              </button>
            ))}
          </div>

          {selectedStatus && (
            <div className="status-preview">
              <AlertCircle size={16} aria-hidden="true" />
              <p>
                Will update all {propertyCount} properties to{' '}
                <strong>{BULK_STATUS_OPTIONS.find(s => s.value === selectedStatus)?.label}</strong>
              </p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={handleCancel}>
            Cancel
          </button>
          <button className="btn-confirm" onClick={handleConfirm} disabled={!selectedStatus}>
            Update Status
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkStatusModal;
