import React, { useRef, useState } from 'react';
import { Camera, Trash2, Upload, X, ZoomIn } from 'lucide-react';
import { UserAvatar } from '../../components/common/UserAvatar';
import { validateAvatarFile } from './profileMath.fp';
import { useDeleteAvatar, useUploadAvatar } from './profileQueries';

export interface AvatarUploaderProps {
  name: string;
  avatarUrl?: string | null;
  onToast?: (msg: string, type: 'success' | 'error') => void;
}

export const AvatarUploader: React.FC<AvatarUploaderProps> = ({ name, avatarUrl, onToast }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const uploadMutation = useUploadAvatar();
  const deleteMutation = useDeleteAvatar();

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    const check = validateAvatarFile(file);
    if (!check.valid) {
      onToast?.(check.error ?? 'Invalid image file', 'error');
      return;
    }
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setZoom(1);
  };

  const closeModal = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPendingFile(null);
    setPreviewUrl(null);
    setZoom(1);
  };

  const confirmUpload = () => {
    if (!pendingFile) return;
    const file = pendingFile;
    closeModal();
    uploadMutation.mutate(file, {
      onSuccess: () => onToast?.('Profile photo updated', 'success'),
      onError: err => onToast?.(err.message, 'error'),
    });
  };

  const handleRemove = () => {
    deleteMutation.mutate(undefined, {
      onSuccess: () => onToast?.('Profile photo removed', 'success'),
      onError: err => onToast?.(err.message, 'error'),
    });
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
        onDragOver={e => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => {
          e.preventDefault();
          setDragOver(false);
          handleFileSelected(e.dataTransfer.files[0]);
        }}
        className={`group relative cursor-pointer rounded-full transition-transform ${
          dragOver ? 'scale-105 ring-4 ring-red-500/50' : ''
        }`}
      >
        <UserAvatar name={name} avatarUrl={avatarUrl} size="xl" online />
        <div className="absolute inset-0 flex items-center justify-center rounded-full bg-slate-900/55 opacity-0 transition-opacity group-hover:opacity-100">
          <Camera className="h-6 w-6 text-white" />
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={e => handleFileSelected(e.target.files?.[0])}
      />

      {avatarUrl && (
        <button
          type="button"
          onClick={handleRemove}
          disabled={deleteMutation.isPending}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Remove Photo
        </button>
      )}

      {previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Preview &amp; Crop Avatar
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto mb-4 h-48 w-48 overflow-hidden rounded-full border-2 border-red-500 bg-slate-100">
              <img
                src={previewUrl}
                alt="Avatar preview"
                className={`h-full w-full object-cover transition-transform ${
                  zoom >= 1.8
                    ? 'scale-150'
                    : zoom >= 1.4
                      ? 'scale-125'
                      : zoom > 1
                        ? 'scale-110'
                        : 'scale-100'
                }`}
              />
            </div>
            <label className="mb-4 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <ZoomIn className="h-4 w-4" />
              <input
                type="range"
                min={1}
                max={2.2}
                step={0.1}
                value={zoom}
                onChange={e => setZoom(Number(e.target.value))}
                className="w-full accent-red-500"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmUpload}
                disabled={uploadMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" />
                Save Avatar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
