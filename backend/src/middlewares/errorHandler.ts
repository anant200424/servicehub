import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  // Only log genuine internal server errors (500+) or unexpected unhandled exceptions
  if (!err.statusCode || err.statusCode >= 500) {
    console.error('[Unhandled Server Error]:', err);
  }

  // Mongoose CastError (e.g. invalid ObjectId format)
  if (err.name === 'CastError') {
    return sendError(
      res,
      `Invalid resource identifier: ${err.value}`,
      400,
      ERROR_CODES.VALIDATION_ERROR
    );
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return sendError(
      res,
      `A record with this ${field} already exists.`,
      409,
      ERROR_CODES.CONFLICT,
      { [field]: `Already in use` }
    );
  }

  // JSON syntax parse error
  if (err instanceof SyntaxError && 'body' in err) {
    return sendError(
      res,
      'Malformed JSON body in request payload.',
      400,
      ERROR_CODES.VALIDATION_ERROR
    );
  }

  // Application custom errors
  if (err.statusCode) {
    return sendError(
      res,
      err.message || 'An error occurred',
      err.statusCode,
      err.code || ERROR_CODES.INTERNAL_ERROR,
      err.fields
    );
  }

  // Fallback 500
  return sendError(
    res,
    process.env.NODE_ENV === 'production'
      ? 'An internal server error occurred. Please try again later.'
      : err.message || 'Internal server error',
    500,
    ERROR_CODES.INTERNAL_ERROR
  );
}
