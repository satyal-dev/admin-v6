import fs from 'fs/promises';
import path from 'path';
import { config } from './config';
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';

export interface StoredFile {
  url: string;
  key: string;
}

const localBaseDir = config.localStoragePath;

const ensureLocalPath = async (key: string) => {
  if (config.storageMode !== 'local') return;
  const fullPath = path.join(localBaseDir, key);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  return fullPath;
};

const s3Client = () => {
  if (config.storageMode !== 's3') return null;
  return new S3Client({
    region: config.s3.region,
    credentials: {
      accessKeyId: config.s3.accessKeyId,
      secretAccessKey: config.s3.secretAccessKey,
    },
    endpoint: config.s3.endpoint,
    forcePathStyle: Boolean(config.s3.endpoint),
  });
};

const s3BaseUrl = () => {
  if (config.s3.baseUrl) return config.s3.baseUrl.replace(/\/$/, '');
  if (!config.s3.bucket) return '';
  const endpoint = config.s3.endpoint ? config.s3.endpoint.replace(/\/$/, '') : `https://${config.s3.bucket}.s3.${config.s3.region}.amazonaws.com`;
  return endpoint;
};

export const persistBuffer = async (buffer: Buffer, key: string, contentType: string): Promise<StoredFile> => {
  if (config.storageMode === 's3') {
    const client = s3Client();
    if (!client) {
      throw new Error('S3 client not configured');
    }
    if (!config.s3.bucket) {
      throw new Error('S3 bucket not configured');
    }
    await client.send(
      new PutObjectCommand({
        Bucket: config.s3.bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        ACL: 'public-read',
      })
    );
    return {
      key,
      url: `${s3BaseUrl()}/${key}`,
    };
  }

  const fullPath = await ensureLocalPath(key);
  if (!fullPath) {
    throw new Error('Failed to resolve local path');
  }
  await fs.writeFile(fullPath, buffer);
  return {
    key,
    url: `${config.localBaseUrl.replace(/\/$/, '')}/${key}`,
  };
};

export const readBuffer = async (key: string): Promise<Buffer> => {
  if (config.storageMode === 's3') {
    const client = s3Client();
    if (!client) throw new Error('S3 client not configured');
    const result = await client.send(
      new GetObjectCommand({
        Bucket: config.s3.bucket,
        Key: key,
      })
    );
    const stream = result.Body;
    if (!stream) {
      throw new Error('Empty response body while reading object');
    }
    const chunks: Buffer[] = [];
    for await (const chunk of stream as AsyncIterable<Buffer>) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    }
    return Buffer.concat(chunks);
  }

  const fullPath = path.join(localBaseDir, key);
  return fs.readFile(fullPath);
};

const buildLocalKey = (url: string): string => {
  const base = config.localBaseUrl.replace(/\/$/, '');
  if (!url.startsWith(base)) {
    throw new Error(`Cannot derive key from ${url}`);
  }
  return url.slice(base.length + 1);
};

const buildS3Key = (url: string): string => {
  const base = s3BaseUrl();
  if (!url.startsWith(base)) {
    throw new Error(`Cannot derive key from ${url}`);
  }
  return url.slice(base.length + 1);
};

export const deriveKeyFromUrl = (url: string): string => {
  return config.storageMode === 's3' ? buildS3Key(url) : buildLocalKey(url);
};

export const deleteFile = async (key: string) => {
  if (config.storageMode === 's3') {
    const client = s3Client();
    if (!client) throw new Error('S3 client not configured');
    await client.send(
      new DeleteObjectCommand({
        Bucket: config.s3.bucket,
        Key: key,
      })
    );
    return;
  }

  const fullPath = path.join(localBaseDir, key);
  await fs.unlink(fullPath).catch(() => undefined);
};
