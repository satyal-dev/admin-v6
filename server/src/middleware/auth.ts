import { Request, Response, NextFunction } from 'express';
import { config } from '../config';

export const ensureAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!config.adminToken) {
    return next();
  }
  const header = req.header('x-admin-token');
  if (header && header === config.adminToken) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized' });
};
