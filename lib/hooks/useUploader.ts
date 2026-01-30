import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../supabaseClient';
import { buildStoragePath, getFileCategory, isAcceptedType, sanitizeFilename } from '../uploadUtils';

export type UploadedFile = {
  key: string;
  url: string;
  filename: string;
  contentType: string;
  size: number;
  createdAt: string;
  type: 'image' | 'video' | 'file';
};

export type UploadingFile = {
  id: string;
  filename: string;
  contentType: string;
  size: number;
  progress: number;
  previewUrl?: string;
};

export type UseUploaderOptions = {
  bucket?: string;
  folder?: string;
  accept?: string;
  maxSizeMB?: number;
};

const DEFAULT_MAX_MB = 10;

export const useUploader = (options: UseUploaderOptions = {}) => {
  const {
    bucket = (import.meta as any).env?.VITE_SUPABASE_BUCKET || 'uploads',
    folder = 'app',
    accept = 'image/*',
    maxSizeMB = DEFAULT_MAX_MB,
  } = options;

  const [uploading, setUploading] = useState<Record<string, UploadingFile>>({});
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<Record<string, ReturnType<typeof setInterval>>>({});

  const clearError = useCallback(() => setError(null), []);

  const startProgress = (id: string) => {
    timers.current[id] = setInterval(() => {
      setUploading(prev => {
        const current = prev[id];
        if (!current) return prev;
        const next = current.progress < 90 ? current.progress + 10 : current.progress;
        return { ...prev, [id]: { ...current, progress: next } };
      });
    }, 300);
  };

  const stopProgress = (id: string) => {
    if (timers.current[id]) {
      clearInterval(timers.current[id]);
      delete timers.current[id];
    }
  };

  useEffect(() => {
    return () => {
      Object.values(timers.current).forEach(clearInterval);
      timers.current = {};
    };
  }, []);

  const validateFile = (file: File) => {
    if (!isAcceptedType(file, accept)) {
      return `Unsupported file type: ${file.name}`;
    }
    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      return `File too large (${Math.ceil(file.size / (1024 * 1024))}MB). Max ${maxSizeMB}MB.`;
    }
    return null;
  };

  const uploadFiles = useCallback(async (files: File[]) => {
    setError(null);
    const uploaded: UploadedFile[] = [];

    for (const file of files) {
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        continue;
      }

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const previewUrl = file.type.startsWith('image/') || file.type.startsWith('video/')
        ? URL.createObjectURL(file)
        : undefined;
      setUploading(prev => ({
        ...prev,
        [id]: {
          id,
          filename: file.name,
          contentType: file.type,
          size: file.size,
          progress: 5,
          previewUrl,
        },
      }));
      startProgress(id);

      const safeName = sanitizeFilename(file.name);
      const storageKey = buildStoragePath(folder, safeName);
      const { error: uploadError } = await supabase.storage.from(bucket).upload(storageKey, file, {
        upsert: false,
        contentType: file.type,
      });

      stopProgress(id);

      if (uploadError) {
        setError(uploadError.message);
        setUploading(prev => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
        continue;
      }

      const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(storageKey);
      const url = publicData.publicUrl;
      const now = new Date().toISOString();

      uploaded.push({
        key: storageKey,
        url,
        filename: file.name,
        contentType: file.type,
        size: file.size,
        createdAt: now,
        type: getFileCategory(file.type),
      });

      setUploading(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }

    return uploaded;
  }, [accept, bucket, folder, maxSizeMB]);

  return {
    uploadFiles,
    uploading,
    error,
    clearError,
  };
};
