import { Pool } from 'pg';
import { config } from './config';

if (!config.databaseUrl) {
  throw new Error('DATABASE_URL is required for the vehicle media API');
}

export const pool = new Pool({
  connectionString: config.databaseUrl,
});

export const query = (text: string, params?: unknown[]) => pool.query(text, params);
