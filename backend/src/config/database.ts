import mongoose from 'mongoose';
import { config } from './config';

/**
 * Connect to MongoDB database
 * @returns Promise that resolves when connected
 */
export const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(config.mongoURI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    if (error instanceof Error) {
      console.error(`MongoDB connection failed: ${error.message}`);
      console.log('Running in demo mode without database connection');
      console.log('To use full functionality, please install MongoDB or Docker');
      console.log('Quick setup options:');
      console.log('1. Install Docker Desktop and run: docker compose up -d mongodb');
      console.log('2. Install MongoDB locally and update MONGO_URI in .env');
    } else {
      console.error('Unknown MongoDB connection error - running without database');
    }
    // Don't exit - continue without database for demo purposes
  }
};

/**
 * Close MongoDB connection
 * Useful for testing and graceful shutdowns
 */
export const disconnectDB = async (): Promise<void> => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  } catch (error) {
    console.error('Error closing MongoDB connection:', error);
  }
};