import winston from 'winston';
import { config } from './config';

const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4
};

// Create custom format to ensure consistent property order
const customFormat = winston.format.printf(({ level, message, timestamp, ...rest }) => {
  return JSON.stringify({ timestamp, level, message, ...rest });
});

export const logger = winston.createLogger({
  level: config.logLevel,
  levels: logLevels,
  format: winston.format.combine(
    winston.format.timestamp(),
    customFormat
  ),
  transports: [
    new winston.transports.Console()
  ]
});
