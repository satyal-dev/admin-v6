import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import {
  fetchVehicleMedia,
  uploadVehicleMedia,
  finalizeVehicleMedia,
  reorderVehicleMedia,
  deleteVehicleMedia,
  VehicleMediaRow,
} from '../api/media';
import { SortableThumbnailItem } from '../../components/gallery/SortableThumbnailGrid';
import { LightboxItem } from '../../components/gallery/ThumbnailStrip';

interface PendingUpload {
  tempId: string;
  file: File;
  kind: 'image' | 'video';
  previewUrl: string;
  objectUrl?: string;
  progress: number;
  status: 'queued' | 'uploading' | 'error';
  error?: string;
}

export type ToastVariant = 'success' | 'error';

export interface GalleryToast {
  id: string;
  message: string;
  variant: ToastVariant;
}

export interface VehicleMediaManagerController {
  vehicleId?: string;
  mediaRows: VehicleMediaRow[];
  mediaItems: SortableThumbnailItem[];
  lightboxItems: LightboxItem[];
  isLoading: boolean;
  isError: boolean;
  error?: Error | unknown;
  toastQueue: GalleryToast[];
  pendingUploads: PendingUpload[];
  hasPendingUploads: boolean;
  pendingCount: number;
  isFinalizing: boolean;
  isCropPreviewOpen: boolean;
  smartCropPreviewImage?: string;
  addToast: (message: string, variant: ToastVariant) => void;
  handleFiles: (files: File[]) => void;
  handleReorder: (orderedIds: string[]) => void;
  handleRemove: (id: string, status: SortableThumbnailItem['status']) => void;
  finalizeGallery: () => void;
  openCropPreview: () => void;
  closeCropPreview: () => void;
  isFetching: boolean;
}

const generateTempId = () => {
  if (typeof globalThis !== 'undefined' && typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
};

const createVideoPoster = (file: File): Promise<string> =>
  new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.playsInline = true;
    video.muted = true;
    video.src = URL.createObjectURL(file);
    const cleanup = () => {
      URL.revokeObjectURL(video.src);
      video.remove();
    };
    const handleLoad = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 213;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        cleanup();
        resolve(canvas.toDataURL('image/webp'));
        return;
      }
      cleanup();
      resolve('');
    };
    const handleError = () => {
      cleanup();
      resolve('');
    };
    video.addEventListener('loadeddata', handleLoad, { once: true });
    video.addEventListener('error', handleError, { once: true });
  });

export const useVehicleMediaManager = (vehicleId?: string) => {
  const queryClient = useQueryClient();
  const [orderedIds, setOrderedIds] = useState<string[]>([]);
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);
  const [toastQueue, setToastQueue] = useState<GalleryToast[]>([]);
  const [isCropPreviewOpen, setCropPreviewOpen] = useState(false);
  const uploadQueue = useRef<PendingUpload[]>([]);
  const activeUploads = useRef(0);
  const pendingUploadsRef = useRef<PendingUpload[]>([]);
  const toastTimers = useRef<number[]>([]);

  const { data = [], isLoading, isError, error, isFetching } = useQuery<VehicleMediaRow[]>({
    queryKey: ['vehicle-media', vehicleId],
    queryFn: () => fetchVehicleMedia(vehicleId!),
    enabled: Boolean(vehicleId),
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!vehicleId) return;
    setOrderedIds((prev) => {
      const pending = prev.filter((id) => id.startsWith('pending-'));
      const savedIds = data.map((row) => row.id);
      const dedupPending = pending.filter((tempId) => !savedIds.includes(tempId));
      const next = [...savedIds, ...dedupPending];
      if (prev.length === next.length && prev.every((id, idx) => id === next[idx])) {
        return prev;
      }
      return next;
    });
  }, [data, vehicleId]);

  useEffect(() => {
    pendingUploadsRef.current = pendingUploads;
  }, [pendingUploads]);

  useEffect(() => () => {
    pendingUploadsRef.current.forEach((item) => {
      if (item.objectUrl) {
        URL.revokeObjectURL(item.objectUrl);
      }
    });
    toastTimers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const enqueueToast = useCallback((message: string, variant: ToastVariant) => {
    const id = generateTempId();
    setToastQueue((prev) => [...prev, { id, message, variant }]);
    const timer = window.setTimeout(() => {
      setToastQueue((prev) => prev.filter((toast) => toast.id !== id));
    }, 4000);
    toastTimers.current.push(timer);
  }, []);

  const mediaItems = useMemo<SortableThumbnailItem[]>(() => {
    const savedMap = new Map<string, SortableThumbnailItem>();
    data.forEach((row) => {
      savedMap.set(row.id, {
        id: row.id,
        kind: row.kind,
        status: 'saved',
        previewUrl: row.thumb_url || row.processed_url || row.original_url,
        fileName: `${row.kind}-${row.id}`,
        durationSec: row.duration_sec,
      });
    });

    const pendingMap = new Map<string, SortableThumbnailItem>();
    pendingUploads.forEach((upload) => {
      pendingMap.set(upload.tempId, {
        id: upload.tempId,
        kind: upload.kind,
        status: 'pending',
        previewUrl: upload.previewUrl,
        progress: upload.progress,
        fileName: upload.file.name,
        error: upload.status === 'error' ? upload.error : undefined,
      });
    });

    const ordered = orderedIds.filter((id) => savedMap.has(id) || pendingMap.has(id));
    const missingSaved = data.map((row) => row.id).filter((id) => !ordered.includes(id));
    const missingPending = pendingUploads.map((item) => item.tempId).filter((id) => !ordered.includes(id));
    const finalOrder = [...ordered, ...missingSaved, ...missingPending];

    return finalOrder
      .map((id) => savedMap.get(id) || pendingMap.get(id))
      .filter((item): item is SortableThumbnailItem => Boolean(item));
  }, [data, orderedIds, pendingUploads]);

  const lightboxItems = useMemo<LightboxItem[]>(
    () =>
      data.map((row) => ({
        id: row.id,
        kind: row.kind,
        processed_url: row.processed_url || row.original_url,
        thumb_url: row.thumb_url || row.processed_url || row.original_url,
      })),
    [data]
  );

  const reorderMutation = useMutation({
    mutationFn: (ids: string[]) => reorderVehicleMedia(vehicleId!, ids),
    onSuccess: () => {
      enqueueToast('Order saved', 'success');
      queryClient.invalidateQueries({ queryKey: ['vehicle-media', vehicleId] });
    },
    onError: () => enqueueToast('Unable to save order', 'error'),
  });

  const finalizeMutation = useMutation({
    mutationFn: () => finalizeVehicleMedia(vehicleId!),
    onSuccess: () => {
      enqueueToast('Gallery finalized with 6:4 crop', 'success');
      queryClient.invalidateQueries({ queryKey: ['vehicle-media', vehicleId] });
    },
    onError: () => enqueueToast('Finalizing gallery failed', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (mediaId: string) => deleteVehicleMedia(vehicleId!, mediaId),
    onSuccess: () => {
      enqueueToast('Asset removed', 'success');
      queryClient.invalidateQueries({ queryKey: ['vehicle-media', vehicleId] });
    },
    onError: () => enqueueToast('Unable to remove asset', 'error'),
  });

  const processQueue = useCallback(() => {
    if (!vehicleId) return;
    if (activeUploads.current >= 3 || uploadQueue.current.length === 0) return;
    const next = uploadQueue.current.shift();
    if (!next) return;
    activeUploads.current += 1;
    setPendingUploads((prev) =>
      prev.map((item) => (item.tempId === next.tempId ? { ...item, status: 'uploading' } : item))
    );

    uploadVehicleMedia(vehicleId, next.file, (progress) => {
      setPendingUploads((prev) =>
        prev.map((item) => (item.tempId === next.tempId ? { ...item, progress } : item))
      );
    })
      .then((saved) => {
        if (saved.length) {
          const replacedId = saved[0].id;
          setOrderedIds((prev) => prev.map((id) => (id === next.tempId ? replacedId : id)));
        }
        setPendingUploads((prev) => prev.filter((item) => item.tempId !== next.tempId));
        enqueueToast('Upload complete', 'success');
        queryClient.invalidateQueries({ queryKey: ['vehicle-media', vehicleId] });
      })
      .catch((uploadError) => {
        setPendingUploads((prev) =>
          prev.map((item) =>
            item.tempId === next.tempId
              ? {
                  ...item,
                  status: 'error',
                  error: uploadError instanceof Error ? uploadError.message : 'Upload failed',
                }
              : item
          )
        );
        enqueueToast('Upload failed', 'error');
      })
      .finally(() => {
        activeUploads.current -= 1;
        processQueue();
      });
  }, [enqueueToast, queryClient, vehicleId]);

  const handleFiles = (files: File[]) => {
    if (!vehicleId || !files.length) return;
    Promise.all(
      files.map(async (file) => {
        const kind = file.type.startsWith('video') ? 'video' : 'image';
        const objectUrl = URL.createObjectURL(file);
        const poster = kind === 'image' ? objectUrl : await createVideoPoster(file).catch(() => '');
        return {
          tempId: `pending-${generateTempId()}`,
          file,
          kind,
          previewUrl: poster || objectUrl,
          objectUrl: kind === 'image' || poster === objectUrl ? objectUrl : undefined,
          progress: 0,
          status: 'queued' as const,
        };
      })
    ).then((newUploads) => {
      if (!newUploads.length) return;
      setPendingUploads((prev) => [...prev, ...newUploads]);
      setOrderedIds((prev) => [...prev, ...newUploads.map((item) => item.tempId)]);
      uploadQueue.current.push(...newUploads);
      processQueue();
    });
  };

  const handleReorder = (nextOrder: string[]) => {
    setOrderedIds(nextOrder);
    const savedOnly = nextOrder.filter((id) => !id.startsWith('pending-'));
    if (savedOnly.length) {
      reorderMutation.mutate(savedOnly);
    }
  };

  const handleRemove = (id: string, status: SortableThumbnailItem['status']) => {
    if (status === 'saved') {
      deleteMutation.mutate(id);
      setOrderedIds((prev) => prev.filter((itemId) => itemId !== id));
      return;
    }
    setPendingUploads((prev) => {
      prev
        .filter((item) => item.tempId === id)
        .forEach((item) => {
          if (item.objectUrl) {
            URL.revokeObjectURL(item.objectUrl);
          }
        });
      return prev.filter((item) => item.tempId !== id);
    });
    setOrderedIds((prev) => prev.filter((itemId) => itemId !== id));
    uploadQueue.current = uploadQueue.current.filter((item) => item.tempId !== id);
  };

  const pendingCount = pendingUploads.filter((item) => item.status !== 'error').length;
  const hasPendingUploads = pendingUploads.length > 0;
  const smartCropPreviewImage = mediaItems.find((item) => item.kind === 'image')?.previewUrl;

  const openCropPreview = () => setCropPreviewOpen(true);
  const closeCropPreview = () => setCropPreviewOpen(false);

  return {
    vehicleId,
    mediaRows: data,
    mediaItems,
    lightboxItems,
    isLoading,
    isError,
    error,
    isFetching,
    pendingUploads,
    hasPendingUploads,
    pendingCount,
    toastQueue,
    addToast: enqueueToast,
    isFinalizing: finalizeMutation.isLoading,
    finalizeGallery: () => finalizeMutation.mutate(),
    handleFiles,
    handleReorder,
    handleRemove,
    isCropPreviewOpen,
    smartCropPreviewImage,
    openCropPreview,
    closeCropPreview,
  } as VehicleMediaManagerController;
};

export type { VehicleMediaRow } from '../api/media';
