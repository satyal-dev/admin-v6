import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs/promises';
import mediaRouter from './routes/media';
import { config } from './config';

const app = express();
app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
    optionsSuccessStatus: 200,
  })
);

app.use(express.json({ limit: '15mb' }));

if (config.storageMode === 'local') {
  app.use('/uploads', express.static(config.localStoragePath));
}

app.use('/api/vehicles/:vehicleId/media', mediaRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', mode: config.storageMode });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

const ensureStorage = async () => {
  if (config.storageMode === 'local') {
    await Promise.all([
      fs.mkdir(config.localStoragePath, { recursive: true }),
      fs.mkdir(path.join(config.localStoragePath, 'originals'), { recursive: true }),
      fs.mkdir(path.join(config.localStoragePath, 'processed'), { recursive: true }),
      fs.mkdir(path.join(config.localStoragePath, 'thumbs'), { recursive: true }),
    ]);
  }
};

const start = async () => {
  await ensureStorage();
  app.listen(config.port, () => {
    console.log(`Vehicle media API running on http://localhost:${config.port}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
