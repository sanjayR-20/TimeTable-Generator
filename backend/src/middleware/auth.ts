import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/config';
import User, { IUser, UserRole } from '../models/User';

// Extend Express Request interface to include authenticated user
interface AuthRequest extends Request {
  user?: IUser;
}

/**
 * Authentication middleware to protect routes
 * Verifies the JWT token in the Authorization header
 */
export const authenticate = async (
  req: AuthRequest, 
  res: Response, 
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer') 
      ? authHeader.split(' ')[1] 
      : null;

    // Check if no token
    if (!token) {
      res.status(401).json({ success: false, message: 'Access denied. No token provided' });
      return;
    }

    // Verify token
    const decoded = jwt.verify(token, config.jwtSecret) as { id: string };
    
    // Find user by id
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid token, user not found' });
      return;
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

/**
 * Authorization middleware to restrict routes based on user roles
 * @param roles Array of allowed roles for the route
 */
export const authorize = (roles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    // Check if user exists (should be set by authenticate middleware)
    if (!req.user) {
      res.status(401).json({ success: false, message: 'User not authenticated' });
      return;
    }

    // Check if user has required role
    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user.role}' not authorized`,
      });
      return;
    }

    next();
  };
};