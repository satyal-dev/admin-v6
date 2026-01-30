import { config } from '../config';

export const IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);
export const VIDEO_MIMES = new Set(['video/mp4', 'video/quicktime', 'video/webm']);

export const isImage = (mime: string) => IMAGE_MIMES.has(mime);
export const isVideo = (mime: string) => VIDEO_MIMES.has(mime);

export const assertValidFile = (file: Express.Multer.File) => {
  if (!file.mimetype) {
    throw new Error('Missing MIME type');
  }
  if (!isImage(file.mimetype) && !isVideo(file.mimetype)) {
    throw new Error('Unsupported file type');
  }
  if (isImage(file.mimetype) && file.size > config.maxImageBytes) {
    throw new Error('Image exceeds 12MB limit');
  }
  if (isVideo(file.mimetype) && file.size > config.maxVideoBytes) {
    throw new Error('Video exceeds 120MB limit');
  }
};
