import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { healthCheck } from './healthCheck';

const app = express();
const PORT = process.env.PORT || 8080;

// Support environment variable for auth header name (default to 'authorization')
const AUTH_HEADER_NAME = process.env.AUTH_HEADER_NAME || 'authorization';

app.use(cookieParser());

const distPath = path.join(__dirname, '../dist');

// Health Check endpoint
app.get('/health', healthCheck(distPath));

app.use((req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers[AUTH_HEADER_NAME.toLowerCase()];
  console.log('Receiving request for this path:', req.path);
  // Clear existing auth cookie if no header present
  if (!authHeader) {
    res.clearCookie('auth_name');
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
        console.error('Invalid token decoded:', decoded)
      }
    } catch (error) {
      console.error('Error processing token:', error);
      res.clearCookie('auth_name');
    }
  }
  next();
});

app.use(express.static(distPath));

app.get('*', (req: Request, res: Response) => {
  console.log('Serving index.html as default for unmatched routes');
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Using authentication header: ${AUTH_HEADER_NAME}`);
  console.log('Serving static content from:', distPath);
});
