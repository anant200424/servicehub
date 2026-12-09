import { Response } from 'express';
import { ErrorCode, ERROR_CODES } from '../constants/errorCodes.js';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T = any> {
  success: true;
  data: T;
  pagination?: PaginationMeta;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    fields?: Record<string, string>;
  };
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  pagination?: PaginationMeta,
  message?: string
): Response {
  const payload: ApiSuccessResponse<T> = {
    success: true,
    data,
    ...(pagination && { pagination }),
    ...(message && { message }),
  };
  return res.status(statusCode).json(payload);
}

export function sendError(
  res: Response,
  message: string,
  statusCode = 400,
  code: ErrorCode = ERROR_CODES.VALIDATION_ERROR,
  fields?: Record<string, string>
): Response {
  const payload: ApiErrorResponse = {
    success: false,
    error: {
      code,
      message,
      ...(fields && { fields }),
    },
  };
  return res.status(statusCode).json(payload);
}
