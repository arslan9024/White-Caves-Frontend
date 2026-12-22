import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { BULK_NOTIFICATION_TEMPLATES, BulkNotificationTemplate } from './BulkOperations.constants';
import './BulkStatusModal.css';

interface BulkNotificationModalProps {
  isOpen: boolean;
  propertyCount: number;
  onConfirm: (payload: { message: string; type: string }) => void;
  onCancel: () => void;
}

const BulkNotificationModal: React.FC<BulkNotificationModalProps> = ({
  isOpen,
  propertyCount,
  onConfirm,
  onCancel,
}) => {
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');

  const handleUseTemplate = (template: BulkNotificationTemplate) => {
    setMessage(template.message);
    setMessageType(template.type);
  };

  const handleConfirm = () => {
    if (message.trim()) {
      onConfirm({
        message: message.trim(),
        type: messageType,
      });
      setMessage('');
      setMessageType('info');
    }
  };

  const handleCancel = () => {
    setMessage('');
    setMessageType('info');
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
        className="bulk-notification-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-notification-modal-title"
      >
        <div className="modal-header">
          <h2 id="bulk-notification-modal-title">Send Notification</h2>
          <button type="button" className="modal-close" onClick={handleCancel} aria-label="Close">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-description">
            Send a notification to agents for <strong>{propertyCount}</strong> properties:
          </p>

          <div className="notification-template">
            {BULK_NOTIFICATION_TEMPLATES.map((template, index) => (
              <button
                type="button"
                key={index}
                className="template-btn"
                onClick={() => handleUseTemplate(template)}
              >
                {template.label}
              </button>
            ))}
          </div>

          <textarea
            className="notification-input"
            placeholder="Enter your message here..."
            value={message}
            onChange={e => setMessage(e.target.value)}
            aria-label="Notification message"
          />

          <div className="notification-type-group">
            <label htmlFor="bulk-notification-type" className="notification-type-label">
              Notification Type:
            </label>
            <select
              id="bulk-notification-type"
              className="notification-type-select"
              value={messageType}
              onChange={e => setMessageType(e.target.value)}
            >
              <option value="info">Information</option>
              <option value="warning">Warning</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={handleCancel}>
            Cancel
          </button>
          <button className="btn-confirm" onClick={handleConfirm} disabled={!message.trim()}>
            Send Notification
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkNotificationModal;
