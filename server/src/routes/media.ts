import express from 'express';
import multer from 'multer';
import path from 'path';
import sharp from 'sharp';
import { randomUUID } from 'crypto';
import { query } from '../db';
import { config } from '../config';
import { ensureAdmin } from '../middleware/auth';
import { assertValidFile, isImage, isVideo } from '../utils/validation';
import { persistBuffer, deriveKeyFromUrl, readBuffer, deleteFile } from '../storage';
import { captureVideoPoster, probeVideoBuffer } from '../utils/ffmpeg';

const router = express.Router({ mergeParams: true });
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxVideoBytes },
});

router.use(ensureAdmin);

const withVehicle = (req: express.Request) => {
  const vehicleId = req.params.vehicleId;
  if (!vehicleId) {
    throw new Error('Missing vehicleId');
  }
  return vehicleId;
};

router.get('/', async (req, res) => {
  const vehicleId = withVehicle(req);
  const { rows } = await query('SELECT * FROM vehicle_media WHERE vehicle_id = $1 ORDER BY sort_order ASC', [vehicleId]);
  res.json(rows);
});

router.post('/upload', upload.array('files[]'), async (req, res) => {
  const vehicleId = withVehicle(req);
  const files = req.files as Express.Multer.File[];
  if (!files || files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }

  const maxSortResult = await query('SELECT COALESCE(MAX(sort_order), 0) AS max_sort FROM vehicle_media WHERE vehicle_id = $1', [vehicleId]);
  let nextSort = Number(maxSortResult.rows[0]?.max_sort ?? 0);
  const inserted: any[] = [];

  for (const file of files) {
    try {
      assertValidFile(file);
    } catch (error: any) {
      return res.status(400).json({ error: `${file.originalname}: ${error.message}` });
    }

    const kind = isImage(file.mimetype) ? 'image' : 'video';
    const extension = path.extname(file.originalname) || (kind === 'image' ? '.jpg' : '.mp4');
    const originalKey = `originals/${randomUUID()}${extension}`;
    const originalStored = await persistBuffer(file.buffer, originalKey, file.mimetype);
    let thumbStored;
    let duration_sec: number | null = null;
    let width: number | null = null;
    let height: number | null = null;
    let processedUrl = originalStored.url;

    if (kind === 'image') {
      const metadata = await sharp(file.buffer).metadata();
      width = metadata.width ?? null;
      height = metadata.height ?? null;
      const thumbBuffer = await sharp(file.buffer)
        .resize({ width: 640, height: 426, fit: 'cover', position: 'center' })
        .webp({ quality: 78 })
        .toBuffer();
      thumbStored = await persistBuffer(thumbBuffer, `thumbs/${randomUUID()}.webp`, 'image/webp');
    } else {
      const videoMeta = await probeVideoBuffer(file.buffer);
      width = videoMeta.width;
      height = videoMeta.height;
      duration_sec = videoMeta.duration;
      const posterBuffer = await captureVideoPoster(file.buffer);
      thumbStored = await persistBuffer(posterBuffer, `thumbs/${randomUUID()}.webp`, 'image/webp');
    }

    const id = randomUUID();
    const insertedRow = await query(
      `
      INSERT INTO vehicle_media (
        id, vehicle_id, kind, original_url, processed_url, thumb_url, width, height, duration_sec, sort_order
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *
      `,
      [
        id,
        vehicleId,
        kind,
        originalStored.url,
        processedUrl,
        thumbStored.url,
        width,
        height,
        duration_sec,
        ++nextSort,
      ]
    );

    inserted.push(insertedRow.rows[0]);
  }

  res.status(201).json(inserted);
});

router.patch('/reorder', express.json(), async (req, res) => {
  const vehicleId = withVehicle(req);
  const { orderedIds } = req.body as { orderedIds: string[] };
  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ error: 'orderedIds must be an array' });
  }

  await query('BEGIN');
  try {
    for (let idx = 0; idx < orderedIds.length; idx += 1) {
      const id = orderedIds[idx];
      await query(
        'UPDATE vehicle_media SET sort_order = $1 WHERE id = $2 AND vehicle_id = $3',
        [idx + 1, id, vehicleId]
      );
    }
    await query('COMMIT');
    const { rows } = await query('SELECT * FROM vehicle_media WHERE vehicle_id = $1 ORDER BY sort_order ASC', [vehicleId]);
    res.json(rows);
  } catch (err) {
    await query('ROLLBACK');
    throw err;
  }
});

const cropRatio = { width: 1200, height: 800 };
const thumbRatio = { width: 640, height: 426 };

const processImageRow = async (row: any) => {
  const originalKey = deriveKeyFromUrl(row.original_url);
  const originalBuffer = await readBuffer(originalKey);
  const processedBuffer = await sharp(originalBuffer)
    .resize({ width: cropRatio.width, height: cropRatio.height, fit: 'cover', position: 'center' })
    .webp({ quality: 82 })
    .toBuffer();

  const thumbBuffer = await sharp(originalBuffer)
    .resize({ width: thumbRatio.width, height: thumbRatio.height, fit: 'cover', position: 'center' })
    .webp({ quality: 78 })
    .toBuffer();

  const processedStored = await persistBuffer(processedBuffer, `processed/${randomUUID()}.webp`, 'image/webp');
  const thumbStored = await persistBuffer(thumbBuffer, `thumbs/${randomUUID()}.webp`, 'image/webp');

  const metadata = await sharp(processedBuffer).metadata();
  const width = metadata.width ?? null;
  const height = metadata.height ?? null;

  if (row.processed_url) {
    await deleteFile(deriveKeyFromUrl(row.processed_url));
  }
  if (row.thumb_url) {
    await deleteFile(deriveKeyFromUrl(row.thumb_url));
  }

  await query(
    `
    UPDATE vehicle_media
    SET processed_url = $1,
        thumb_url = $2,
        width = $3,
        height = $4,
        updated_at = NOW()
    WHERE id = $5
    `,
    [processedStored.url, thumbStored.url, width, height, row.id]
  );
};

router.post('/finalize', express.json(), async (req, res) => {
  const vehicleId = withVehicle(req);
  const { rows } = await query('SELECT * FROM vehicle_media WHERE vehicle_id = $1 ORDER BY sort_order ASC', [vehicleId]);
  for (const row of rows) {
    if (row.kind === 'image') {
      await processImageRow(row);
    }
  }
  const updated = await query('SELECT * FROM vehicle_media WHERE vehicle_id = $1 ORDER BY sort_order ASC', [vehicleId]);
  res.json(updated.rows);
});

router.delete('/:mediaId', async (req, res) => {
  const vehicleId = withVehicle(req);
  const { mediaId } = req.params;
  const { rows } = await query('SELECT * FROM vehicle_media WHERE id = $1 AND vehicle_id = $2', [mediaId, vehicleId]);
  if (rows.length === 0) {
    return res.status(404).json({ error: 'Media item not found' });
  }
  const row = rows[0];
  await query('DELETE FROM vehicle_media WHERE id = $1', [mediaId]);

  const collectedKeys = [];
  if (row.original_url) collectedKeys.push(deriveKeyFromUrl(row.original_url));
  if (row.processed_url) collectedKeys.push(deriveKeyFromUrl(row.processed_url));
  if (row.thumb_url) collectedKeys.push(deriveKeyFromUrl(row.thumb_url));
  await Promise.all(collectedKeys.map((key) => deleteFile(key)));

  res.status(204).end();
});

export default router;
