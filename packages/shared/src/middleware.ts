import { Request, Response, NextFunction } from 'express';
import { ApiResponse, TokenPayload } from './types';
import * as jwt from 'jsonwebtoken';

// Extend Express Request to include decoded JWT
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

// Error handling middleware
export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  const response: ApiResponse = {
    success: false,
    error: message
  };

  res.status(statusCode).json(response);
};

// Validation error middleware
export const validationErrorHandler = (errors: any[]) => {
  return {
    success: false,
    error: 'Validation failed',
    details: errors.map((err) => ({
      field: err.path.join('.'),
      message: err.message
    }))
  };
};

// JWT verification middleware
export const verifyJWT = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Missing authentication token'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as TokenPayload;
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token'
    });
  }
};

// Role-based authorization middleware
export const authorize = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions'
      });
    }

    next();
  };
};

// Success response wrapper
export const sendSuccess = <T>(res: Response, data: T, message = 'Success', statusCode = 200) => {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message
  };
  res.status(statusCode).json(response);
};

// Error response wrapper
export const sendError = (res: Response, error: string, statusCode = 400) => {
  const response: ApiResponse = {
    success: false,
    error
  };
  res.status(statusCode).json(response);
};
