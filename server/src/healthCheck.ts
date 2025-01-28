import { Request, Response } from 'express';
import path from 'path';
import fs from 'fs/promises';

export function healthCheck(distPath: string) {
  return async (_req: Request, res: Response) => {
    try {
      // Validate the server can access the static file
      await fs.access(path.join(distPath, 'index.html'));

      res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(503).json({
        status: 'unhealthy',
        error: 'Cannot access static files'
      });
    }
  };
}
