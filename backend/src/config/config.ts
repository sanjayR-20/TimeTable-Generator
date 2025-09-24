import * as dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

interface Config {
  nodeEnv: string;
  port: number;
  mongoURI: string;
  jwtSecret: string;
  jwtExpire: string;
}

// Configuration object with default values
export const config: Config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  mongoURI: process.env.MONGO_URI || 'mongodb://localhost:27017/college-timetable-pro',
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
  jwtExpire: process.env.JWT_EXPIRE || '30d',
};

// Validate critical configuration
if (config.nodeEnv === 'production' && config.jwtSecret === 'your-secret-key') {
  console.warn('WARNING: Using default JWT secret in production environment!');
}