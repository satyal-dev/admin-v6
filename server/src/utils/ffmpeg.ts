import { tmpdir } from 'os';
import path from 'path';
import fs from 'fs/promises';
import { randomUUID } from 'crypto';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegStatic from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';

ffmpeg.setFfmpegPath(ffmpegStatic);
ffmpeg.setFfprobePath(ffprobeStatic.path);

const writeTempBuffer = async (buffer: Buffer, ext: string) => {
  const tmpFile = path.join(tmpdir(), `${randomUUID()}.${ext}`);
  await fs.writeFile(tmpFile, buffer);
  return tmpFile;
};

export const bufferToTempFile = async (buffer: Buffer, ext = 'tmp'): Promise<string> =>
  writeTempBuffer(buffer, ext);

export interface VideoMetadata {
  width: number;
  height: number;
  duration: number;
}

export const probeVideo = (filePath: string): Promise<VideoMetadata> =>
  new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) return reject(err);
      const stream = metadata.streams?.find((s) => s.width && s.height);
      if (!stream || !stream.width || !stream.height || !metadata.format?.duration) {
        return reject(new Error('Unable to read video metadata'));
      }
      resolve({
        width: stream.width,
        height: stream.height,
        duration: Math.round(metadata.format.duration),
      });
    });
  });

export const probeVideoBuffer = async (buffer: Buffer): Promise<VideoMetadata> => {
  const temporary = await bufferToTempFile(buffer, 'tmp');
  try {
    return await probeVideo(temporary);
  } finally {
    await fs.unlink(temporary).catch(() => undefined);
  }
};

export const captureVideoPoster = async (buffer: Buffer): Promise<Buffer> => {
  const inputPath = await bufferToTempFile(buffer, 'tmp');
  const outputPath = path.join(tmpdir(), `${randomUUID()}.webp`);
  try {
    await new Promise<void>((resolve, reject) => {
      ffmpeg(inputPath)
        .outputOptions(['-frames:v 1', '-vf scale=640:-1:flags=lanczos', '-ss 0.5'])
        .output(outputPath)
        .on('end', () => resolve())
        .on('error', (err) => reject(err))
        .run();
    });
    return fs.readFile(outputPath);
  } finally {
    await Promise.all([
      fs.unlink(inputPath).catch(() => undefined),
      fs.unlink(outputPath).catch(() => undefined),
    ]);
  }
};
