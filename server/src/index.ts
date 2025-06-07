import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { healthCheck } from './healthCheck';
import { logout } from './logout';
import { logger } from './logger';
import { config } from './config';

const app = express();
const PORT = config.port;

// Support environment variable for auth header name
const AUTH_HEADER_NAME = config.authHeader;

app.use(cookieParser());

const distPath = path.join(__dirname, '../dist');

// Health Check endpoint
app.get('/health', healthCheck(distPath));

// Logout endpoint
app.get('/logout', logout);

app.use((req: Request, res: Response, next: NextFunction) => {
  logger.http(`Receiving request for path "${req.path}"`);
  
  // Check for _oauth2_proxy cookie first
  if (!req.cookies['_oauth2_proxy']) {
    logger.debug(`No _oauth2_proxy cookie found. Redirecting to /landing`);
    
    // Allow access to landing page and health check
    if (req.path.startsWith('/landing') || req.path === '/health') {
      return next();
    }
    
    // Redirect all other unauthenticated requests to landing
    return res.redirect('/landing');
  }

  // Process JWT from header if _oauth2_proxy exists
  const authHeader = req.headers[AUTH_HEADER_NAME.toLowerCase()];
  
  if (!authHeader) {
    res.clearCookie('auth_name');
    logger.debug(`No authentication header found. Cleared auth_name cookie.`);
    return next();
  }

  if (typeof authHeader === 'string') {
    let token = authHeader;
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }

    try {
      const decoded = jwt.decode(token);

      if (decoded && typeof decoded === 'object' && decoded.name) {
        const name = decoded.name;
        res.cookie('auth_name', name, {
          httpOnly: false,
          secure: true,
          sameSite: 'strict',
          path: '/'
        });
      } else {
        res.clearCookie('auth_name');
        logger.error(`Invalid token decoded: ${JSON.stringify(decoded)}`);
      }
    } catch (error) {
      logger.error(`Error processing token: ${error instanceof Error ? error.message : String(error)}`);
      res.clearCookie('auth_name');
    }
  }
  next();
});

app.use(express.static(distPath));

app.get('*', (req: Request, res: Response) => {
  logger.http(`Serving index.html as default for unmatched route: "${req.path}"`);
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  // Temporarily adjust log level to ensure all startup messages are always displayed
  const originalLevel = logger.level;
  logger.level = 'info';

  logger.info(`Logging level configured: ${config.logLevel}`);
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Using authentication header: ${AUTH_HEADER_NAME}`);
  logger.info(`Serving static content from: ${distPath}`);

  // Log logout configuration status
  const { oauth2ProxyUrl, cognitoDomain, cognitoClientId, finalLogoutUri } = config;
  if (oauth2ProxyUrl && cognitoDomain && cognitoClientId && finalLogoutUri) {
    logger.info('Logout functionality configured and enabled');
  } else {
    logger.warn('Logout functionality not fully configured - missing environment variables');
  }

  // Restore original log level
  logger.level = originalLevel;
});
