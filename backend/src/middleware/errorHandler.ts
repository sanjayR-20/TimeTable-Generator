import { Request, Response, NextFunction } from 'express';

// Define custom error interface extending Error
interface AppError extends Error {
  statusCode?: number;
}

/**
 * Global error handling middleware
 */
export const errorHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Default to 500 if status code not set
  const statusCode = err.statusCode || 500;

  // Set response
  res.status(statusCode).json({
    success: false,
    error: err.message || 'Server Error',
    stack: process.env.NODE_ENV === 'production' ? '🥞' : err.stack,
  });
};