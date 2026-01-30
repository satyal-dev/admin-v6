import React from 'react';
import { ICONS } from '../../constants';
import { Button, Card, Modal } from '../UI';
import { UploadDropzone } from './UploadDropzone';
import { SortableThumbnailGrid, SortableThumbnailItem } from './SortableThumbnailGrid';
import { SaveBar } from './SaveBar';
import { VehicleMediaManagerController } from '../../lib/hooks/useVehicleMediaManager';

interface GalleryManagerPanelProps {
  controller: VehicleMediaManagerController;
}

export const GalleryManagerPanel: React.FC<GalleryManagerPanelProps> = ({ controller }) => {
  const { toastQueue, smartCropPreviewImage, isCropPreviewOpen } = controller;

  const handleRemove = (id: string, status: SortableThumbnailItem['status']) => {
    if (status === 'saved') {
      const confirmed = window.confirm('Remove this media from the gallery?');
      if (!confirmed) return;
    }
    controller.handleRemove(id, status);
  };

  const handlePreviewCrop = () => {
    if (!controller.smartCropPreviewImage) {
      controller.addToast('Upload at least one image to preview the smart crop', 'error');
      return;
    }
    controller.openCropPreview();
  };

  return (
    <div className="space-y-6 relative">
      <UploadDropzone onFilesAdded={controller.handleFiles} disabled={controller.isFinalizing} />

      <Card className="bg-slate-900/80 border-slate-800 shadow-2xl">
        <SortableThumbnailGrid
          items={controller.mediaItems}
          onOrderChange={controller.handleReorder}
          onRemove={handleRemove}
        />
      </Card>

      <SaveBar
        isFinalizing={controller.isFinalizing}
        hasPendingUploads={controller.hasPendingUploads}
        pendingCount={controller.pendingCount}
        onPreviewCrop={handlePreviewCrop}
        onFinalize={controller.finalizeGallery}
      />

      <Modal
        isOpen={isCropPreviewOpen && Boolean(smartCropPreviewImage)}
        onClose={controller.closeCropPreview}
        title="Smart crop preview"
        size="lg"
        footer={<Button onClick={controller.closeCropPreview}>Close</Button>}
      >
        <div className="space-y-6">
          <p className="text-sm text-slate-400">
            Before finalizing, preview how the 6:4 webp output will frame the centered portion of your highlighted image.
          </p>
          {smartCropPreviewImage && (
            <div className="relative aspect-[3/2] rounded-3xl overflow-hidden border border-slate-800 shadow-lg shadow-black/30">
              <img src={smartCropPreviewImage} alt="Crop preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 border-4 border-blue-500/40 pointer-events-none" />
            </div>
          )}
        </div>
      </Modal>

      <div className="fixed top-6 right-6 z-50 space-y-3 pointer-events-none">
        {(toastQueue ?? []).map((toast) => (
          <div
            key={toast.id}
            className={
              `px-4 py-3 rounded-2xl shadow-xl text-sm font-semibold backdrop-blur-xl border ${
                toast.variant === 'success'
                  ? 'bg-emerald-500/90 text-white border-emerald-400'
                  : 'bg-rose-500/90 text-white border-rose-400'
              }`
            }
          >
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
};

interface GalleryManagerModalProps {
  controller: VehicleMediaManagerController;
  isOpen: boolean;
  onClose: () => void;
}

export const GalleryManagerModal: React.FC<GalleryManagerModalProps> = ({ controller, isOpen, onClose }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Vehicle Gallery" size="3xl">
      <GalleryManagerPanel controller={controller} />
    </Modal>
  );
};
