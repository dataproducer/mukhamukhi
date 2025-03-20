import { Request, Response } from 'express';
import path from 'path';
import fs from 'fs/promises';
import { logger } from './logger';

export function healthCheck(distPath: string) {
  return async (_req: Request, res: Response) => {
    try {
      // Validate the server can access the static file
      await fs.access(path.join(distPath, 'index.html'));
      
      logger.debug('Health check passed');
      res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error(`Health check failed: Cannot access static files - ${error instanceof Error ? error.message : String(error)}`);
      res.status(503).json({
        status: 'unhealthy',
        error: 'Cannot access static files'
      });
    }
  };
}
