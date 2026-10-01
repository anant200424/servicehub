import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/token.js';
import { sendError } from '../utils/response.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import { UserModel } from '../models/User.js';
import { SessionModel } from '../models/Session.js';
import { ProviderModel } from '../models/Provider.js';
import { USER_STATUS } from '../constants/status.js';

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return sendError(
        res,
        'Authentication required. Please provide a valid Bearer token or session cookie.',
        401,
        ERROR_CODES.UNAUTHORIZED
      );
    }
    let payload;

    try {
      payload = verifyAccessToken(token);
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        return sendError(
          res,
          'Access token has expired. Please refresh your session.',
          401,
          ERROR_CODES.TOKEN_EXPIRED
        );
      }
      return sendError(
        res,
        'Invalid authentication token.',
        401,
        ERROR_CODES.INVALID_TOKEN
      );
    }

    // Verify user exists and is active in database
    const user = await UserModel.findById(payload.sub);
    if (!user || user.status === USER_STATUS.SUSPENDED) {
      return sendError(
        res,
        'User account not found or has been suspended.',
        401,
        ERROR_CODES.UNAUTHORIZED
      );
    }

    // Check session validity if sessionId is present
    if (payload.sessionId) {
      const session = await SessionModel.findById(payload.sessionId);
      if (!session || !session.isValid || session.expiresAt < new Date()) {
        return sendError(
          res,
          'Session has been revoked or expired. Please sign in again.',
          401,
          ERROR_CODES.TOKEN_EXPIRED
        );
      }
      // Update last active in background
      SessionModel.findByIdAndUpdate(payload.sessionId, { lastActiveAt: new Date() }).exec();
    }

    // Lookup provider ID if role is PROVIDER
    let providerId = payload.providerId;
    if (user.role === 'PROVIDER' && !providerId) {
      const provider = await ProviderModel.findOne({ userId: user._id });
      if (provider) {
        providerId = provider._id.toString();
      }
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
      sessionId: payload.sessionId,
      providerId,
    };

    next();
  } catch (error) {
    next(error);
  }
}
