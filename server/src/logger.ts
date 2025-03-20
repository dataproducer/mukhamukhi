import winston from 'winston';
import { config } from './config';

const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4
};

// Create a more readable format similar to Python's logging style
const pythonLikeFormat = winston.format.printf(({ level, message, timestamp, ...rest }) => {
  // Convert level to uppercase to match Python style
  const upperLevel = level.toUpperCase();
  
  // Format timestamp to be more readable - handle timestamp type properly
  let formattedTime: string;
  if (timestamp) {
    formattedTime = new Date(timestamp as string).toISOString().replace('T', ' ').replace('Z', ' +0000');
  } else {
    formattedTime = new Date().toISOString().replace('T', ' ').replace('Z', ' +0000');
  }
  
  // Get process ID
  const pid = process.pid;
  
  // Return formatted string including process ID: [2025-03-20 19:35:24 +0000] [PID] [INFO] Message here
  return `[${formattedTime}] [${pid}] [${upperLevel}] ${message}`;
});

export const logger = winston.createLogger({
  level: config.logLevel,
  levels: logLevels,
  format: winston.format.combine(
    winston.format.timestamp(),
    pythonLikeFormat
  ),
  transports: [
    new winston.transports.Console()
  ]
});
