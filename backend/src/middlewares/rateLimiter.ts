import rateLimit from 'express-rate-limit';
import { sendError } from '../utils/response.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // 30 attempts
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    return sendError(
      res,
      'Too many authentication attempts. Please try again after 15 minutes.',
      429,
      ERROR_CODES.RATE_LIMIT_EXCEEDED
    );
  },
});

export const paymentLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    return sendError(
      res,
      'Too many payment transactions requested. Please wait before retrying.',
      429,
      ERROR_CODES.RATE_LIMIT_EXCEEDED
    );
  },
});

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    return sendError(
      res,
      'API rate limit exceeded. Please slow down your requests.',
      429,
      ERROR_CODES.RATE_LIMIT_EXCEEDED
    );
  },
});
