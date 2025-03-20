// Centralized configuration values
export const config = {
  logLevel: process.env.LOG_LEVEL || 'info',
  authHeader: process.env.AUTH_HEADER_NAME || 'authorization',
  port: parseInt(process.env.PORT || '8080', 10)
};
