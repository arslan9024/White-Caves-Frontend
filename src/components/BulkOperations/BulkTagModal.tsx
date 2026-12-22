import React, { useEffect, useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import './BulkStatusModal.css';

interface BulkTagModalProps {
  isOpen: boolean;
  propertyCount: number;
  onConfirm: (tags: string[]) => void;
  onCancel: () => void;
}

const BulkTagModal: React.FC<BulkTagModalProps> = ({
  isOpen,
  propertyCount,
  onConfirm,
  onCancel,
}) => {
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  const handleConfirm = () => {
    if (tags.length > 0) {
      onConfirm(tags);
      setTags([]);
      setTagInput('');
    }
  };

  const handleCancel = () => {
    setTags([]);
    setTagInput('');
    onCancel();
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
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
        className="bulk-tag-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-tag-modal-title"
      >
        <div className="modal-header">
          <h2 id="bulk-tag-modal-title">Add Tags to Properties</h2>
          <button type="button" className="modal-close" onClick={handleCancel} aria-label="Close">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-description">
            You are adding tags to <strong>{propertyCount}</strong> properties. Enter tags separated
            by pressing Enter:
          </p>

          <div className="tag-input-wrapper">
            <div className="tag-input-row">
              <input
                type="text"
                placeholder="Enter a tag..."
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyPress={handleKeyPress}
                aria-label="Tag name"
              />
              <button
                type="button"
                className="btn-confirm tag-add-btn"
                onClick={handleAddTag}
                aria-label="Add tag"
              >
                <Plus size={16} aria-hidden="true" />
              </button>
            </div>

            {tags.length > 0 && (
              <div className="tag-list">
                {tags.map((tag, index) => (
                  <div key={index} className="tag-item">
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(index)}
                      aria-label={`Remove ${tag}`}
                    >
                      <Trash2 size={12} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={handleCancel}>
            Cancel
          </button>
          <button className="btn-confirm" onClick={handleConfirm} disabled={tags.length === 0}>
            Add {tags.length > 0 ? `${tags.length}` : ''} Tag(s)
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkTagModal;
