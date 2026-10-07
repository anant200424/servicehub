import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import mongoose from 'mongoose';
import { sendError } from '../utils/response.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export function validate(schema: AnyZodObject, source: 'body' | 'query' | 'params' = 'body') {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = await schema.parseAsync(req[source]);
      req[source] = parsed;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const fields: Record<string, string> = {};
        error.errors.forEach((err) => {
          const path = err.path.join('.');
          fields[path || 'field'] = err.message;
        });

        return sendError(
          res,
          'Validation failed. Please correct the highlighted fields.',
          400,
          ERROR_CODES.VALIDATION_ERROR,
          fields
        );
      }
      next(error);
    }
  };
}

/**
 * Validates that a route parameter is a valid 24-character hexadecimal MongoDB ObjectId
 */
export function validateObjectIdParam(paramName: string = 'id') {
  return (req: Request, res: Response, next: NextFunction) => {
    const val = req.params[paramName];
    if (val && !mongoose.Types.ObjectId.isValid(val)) {
      return sendError(
        res,
        `Invalid identifier parameter '${paramName}'. Must be a valid 24-character hexadecimal ObjectId.`,
        400,
        ERROR_CODES.VALIDATION_ERROR
      );
    }
    next();
  };
}

function cleanObject(obj: unknown): unknown {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(cleanObject);
  }
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (key.startsWith('$') || key.includes('.')) {
      continue;
    }
    clean[key] = cleanObject(value);
  }
  return clean;
}

/**
 * Universal NoSQL injection defense middleware.
 * Recursively strips MongoDB query operators ($gt, $where, etc.) from body, query, and params.
 */
export function noSqlSanitizer(req: Request, _res: Response, next: NextFunction) {
  if (req.body && typeof req.body === 'object') {
    req.body = cleanObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = cleanObject(req.query) as typeof req.query;
  }
  if (req.params && typeof req.params === 'object') {
    req.params = cleanObject(req.params) as typeof req.params;
  }
  next();
}
