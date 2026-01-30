import React from 'react';
import { Button } from '../UI';

interface SaveBarProps {
  isFinalizing: boolean;
  hasPendingUploads: boolean;
  pendingCount: number;
  onPreviewCrop: () => void;
  onFinalize: () => void;
}

export const SaveBar: React.FC<SaveBarProps> = ({
  isFinalizing,
  hasPendingUploads,
  pendingCount,
  onPreviewCrop,
  onFinalize,
}) => (
  <div className="rounded-3xl border border-slate-800 bg-slate-900/80 backdrop-blur-xl shadow-2xl shadow-black/30 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
    <div>
      <p className="text-xs font-black uppercase tracking-[0.4em] text-slate-400">Smart crop · 6:4</p>
      <p className="text-sm text-slate-300">
        Images are optimistically uploaded and cropped on save (webp quality ~82, centered cover).
      </p>
      {hasPendingUploads && (
        <p className="text-[12px] font-semibold text-amber-300 mt-1">
          Waiting for {pendingCount} pending upload{pendingCount === 1 ? '' : 's'}…
        </p>
      )}
    </div>
    <div className="flex items-center gap-3">
      <Button variant="ghost" size="md" onClick={onPreviewCrop} className="px-4">
        Preview the crop
      </Button>
      <Button
        variant="primary"
        size="md"
        onClick={onFinalize}
        disabled={hasPendingUploads}
        isLoading={isFinalizing}
      >
        {hasPendingUploads ? 'Waiting for uploads' : 'Finalize gallery'}
      </Button>
    </div>
  </div>
);
