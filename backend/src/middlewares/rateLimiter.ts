import rateLimit from 'express-rate-limit';
import { sendError } from '../utils/response.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export const authLimiter = rateLimit({
  windowMs: 2 * 60 * 1000, // 15 minutes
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
  windowMs: 2 * 60 * 1000,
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

export const newsletterLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // Max 10 subscription attempts per IP per 15 min
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    return sendError(
      res,
      'Too many newsletter requests. Please wait a few moments before trying again.',
      429,
      ERROR_CODES.RATE_LIMIT_EXCEEDED
    );
  },
});

export const streamLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 30, // Max 30 stream connections per 5 min
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    return sendError(
      res,
      'Too many stream subscriptions requested. Please retry shortly.',
      429,
      ERROR_CODES.RATE_LIMIT_EXCEEDED
    );
  },
});

export const webhookLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 60, // Max 60 webhooks per minute
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    return sendError(
      res,
      'Webhook rate limit exceeded.',
      429,
      ERROR_CODES.RATE_LIMIT_EXCEEDED
    );
  },
});

export const assetLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 150, // Max 150 avatar/media asset requests per 5 min
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    return sendError(
      res,
      'Too many asset requests. Please slow down.',
      429,
      ERROR_CODES.RATE_LIMIT_EXCEEDED
    );
  },
});

