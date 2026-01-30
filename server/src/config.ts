import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_PORT = 4000;
const STORAGE_DIR = path.resolve(process.cwd(), 'storage');

export type StorageMode = 'local' | 's3';

export const config = {
  port: Number(process.env.PORT ?? DEFAULT_PORT),
  storageMode: (process.env.STORAGE_MODE as StorageMode) ?? 'local',
  localStoragePath: process.env.LOCAL_STORAGE_PATH ?? STORAGE_DIR,
  localBaseUrl: process.env.LOCAL_STORAGE_BASE_URL ?? `http://localhost:${process.env.PORT ?? DEFAULT_PORT}/uploads`,
  s3: {
    bucket: process.env.S3_BUCKET ?? '',
    region: process.env.S3_REGION ?? 'us-east-1',
    accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
    endpoint: process.env.S3_ENDPOINT, // optional custom endpoint
    baseUrl: process.env.S3_BASE_URL ?? undefined,
  },
  adminToken: process.env.API_ADMIN_TOKEN ?? '',
  databaseUrl: process.env.DATABASE_URL ?? '',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  concurrencyLimit: Number(process.env.PROCESSING_CONCURRENCY ?? 4),
  maxImageBytes: 12 * 1024 * 1024,
  maxVideoBytes: 120 * 1024 * 1024,
};
