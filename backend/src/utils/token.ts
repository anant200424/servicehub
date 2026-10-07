import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { UserRole } from '../constants/roles.js';

export interface TokenPayload {
  sub: string;
  role: UserRole;
  email: string;
  sessionId?: string;
  providerId?: string;
  jti?: string;
}

export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(
    { ...payload, jti: crypto.randomBytes(8).toString('hex') },
    env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: env.ACCESS_TOKEN_EXPIRATION as jwt.SignOptions['expiresIn'],
    }
  );
}

export function generateRefreshToken(payload: TokenPayload, expiresIn?: string | number): string {
  return jwt.sign(
    { ...payload, jti: crypto.randomBytes(16).toString('hex') },
    env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: (expiresIn || env.REFRESH_TOKEN_EXPIRATION) as jwt.SignOptions['expiresIn'],
    }
  );
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, env.ACCESS_TOKEN_SECRET) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, env.REFRESH_TOKEN_SECRET) as TokenPayload;
}
