import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = process.env.PORT || 8080;

// Cookie parser middleware
app.use(cookieParser());

const distPath = path.join(__dirname, '../dist');

// Middleware to extract name from Bearer token
app.use((req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      // Decode JWT token
      const decoded = jwt.decode(token);

      if (decoded && typeof decoded === 'object' && decoded.name) {
        // Extract name claim from token
        const name = decoded.name;

        // Set cookie
        res.cookie('auth_name', name, {
          httpOnly: false,
          secure: true,
          sameSite: 'strict',
          path: '/'
        });
      }
    } catch (error) {
      console.error('Error processing token:', error);
    }
  }
  next();
});

// Serve static files from Vue build
app.use(express.static(distPath));

// All unmatched routes go to index.html (SPA)
app.get('*', (req: Request, res: Response) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
