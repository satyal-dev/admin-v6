import type { UploadedFile } from './hooks/useUploader';

export const sanitizeFilename = (filename: string) =>
  filename
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');

export const buildStoragePath = (folder: string, filename: string) => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const uuid = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const safeFolder = folder.replace(/^\/+|\/+$/g, '');
  return `${safeFolder}/${year}/${month}/${day}/${uuid}-${filename}`;
};

export const getFileCategory = (contentType: string): UploadedFile['type'] => {
  if (contentType.startsWith('image/')) return 'image';
  if (contentType.startsWith('video/')) return 'video';
  return 'file';
};

export const isAcceptedType = (file: File, accept: string) => {
  if (!accept) return true;
  const accepted = accept.split(',').map(t => t.trim()).filter(Boolean);
  if (accepted.length === 0) return true;
  return accepted.some(type => {
    if (type.endsWith('/*')) {
      const prefix = type.replace('/*', '');
      return file.type.startsWith(`${prefix}/`);
    }
    return file.type === type;
  });
};

export const getFilenameFromUrl = (url: string) => {
  try {
    const clean = url.split('?')[0];
    return decodeURIComponent(clean.split('/').pop() || 'file');
  } catch {
    return 'file';
  }
};

export const guessContentTypeFromUrl = (url: string) => {
  const lower = url.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.mp4')) return 'video/mp4';
  if (lower.endsWith('.mov')) return 'video/quicktime';
  if (lower.endsWith('.pdf')) return 'application/pdf';
  return 'application/octet-stream';
};

export const toUploadedFile = (url: string): UploadedFile => {
  const contentType = guessContentTypeFromUrl(url);
  return {
    key: '',
    url,
    filename: getFilenameFromUrl(url),
    contentType,
    size: 0,
    createdAt: new Date().toISOString(),
    type: getFileCategory(contentType),
  };
};

export const toUploadedFiles = (urls?: string[] | null) =>
  (urls || []).map(toUploadedFile);

export const dataUrlToFile = (dataUrl: string, filename: string) => {
  const [meta, data] = dataUrl.split(',');
  const match = /data:(.*?);base64/.exec(meta);
  const contentType = match ? match[1] : 'image/jpeg';
  const binary = atob(data);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }
  return new File([array], filename, { type: contentType });
};
