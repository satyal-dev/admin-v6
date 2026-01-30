import React, { useEffect } from 'react';
import { ICONS } from '../../constants';
import { AppIcon } from '../UI';
import type { UploadedFile } from '../../lib/hooks/useUploader';

interface ImageLightboxViewerProps {
  isOpen: boolean;
  files: UploadedFile[];
  startIndex: number;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export const ImageLightboxViewer: React.FC<ImageLightboxViewerProps> = ({
  isOpen,
  files,
  startIndex,
  onClose,
  onChangeIndex,
}) => {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onChangeIndex(Math.max(0, startIndex - 1));
      if (e.key === 'ArrowRight') onChangeIndex(Math.min(files.length - 1, startIndex + 1));
    };
    if (isOpen) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [files.length, isOpen, onChangeIndex, onClose, startIndex]);

  if (!isOpen || files.length === 0) return null;

  const file = files[startIndex];
  const isVideo = file.type === 'video';

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-6">
      <button
        type="button"
        className="absolute top-6 right-6 p-2 rounded-full bg-slate-900/70 text-slate-100 hover:bg-slate-800 transition-colors"
        onClick={onClose}
        aria-label="Close viewer"
      >
        <AppIcon icon={ICONS.X} size={20} />
      </button>

      {startIndex > 0 && (
        <button
          type="button"
          className="absolute left-4 md:left-8 p-2 rounded-full bg-slate-900/70 text-slate-100 hover:bg-slate-800 transition-colors"
          onClick={() => onChangeIndex(startIndex - 1)}
          aria-label="Previous"
        >
          <AppIcon icon={ICONS.ChevronLeft} size={24} />
        </button>
      )}

      {startIndex < files.length - 1 && (
        <button
          type="button"
          className="absolute right-4 md:right-8 p-2 rounded-full bg-slate-900/70 text-slate-100 hover:bg-slate-800 transition-colors"
          onClick={() => onChangeIndex(startIndex + 1)}
          aria-label="Next"
        >
          <AppIcon icon={ICONS.ChevronRight} size={24} />
        </button>
      )}

      <div className="max-w-4xl w-full">
        <div className="bg-slate-900/80 rounded-3xl overflow-hidden border border-slate-800/80 shadow-2xl shadow-black/50">
          {isVideo ? (
            <video src={file.url} controls className="w-full max-h-[70vh] object-contain bg-black" />
          ) : (
            <img src={file.url} alt={file.filename} className="w-full max-h-[70vh] object-contain bg-black" />
          )}
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm font-bold text-white">{file.filename}</p>
          <p className="text-xs text-white/60 uppercase tracking-widest">{startIndex + 1} / {files.length}</p>
        </div>
      </div>
    </div>
  );
};
