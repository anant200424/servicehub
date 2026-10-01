import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/authService.js';
import { sendSuccess } from '../utils/response.js';

export class AuthController {
  public static async sendRegistrationOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.sendRegistrationOtp(req.body);
      return sendSuccess(res, result, 200, undefined, 'A 6-digit verification code has been sent to your email address.');
    } catch (error) {
      next(error);
    }
  }

  public static async verifyRegistrationOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, otp } = req.body;
      const result = await AuthService.verifyRegistrationOtp(email, otp, req.ip, req.headers['user-agent']);

      // Set secure HttpOnly cookies for Web authentication
      res.cookie('accessToken', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000, // 15 mins
        path: '/',
      });
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
      });

      return sendSuccess(
        res,
        {
          user: result.user,
          providerId: result.providerId,
        },
        201,
        undefined,
        'Email verified successfully! Welcome to ServiceHub.'
      );
    } catch (error) {
      next(error);
    }
  }

  public static async resendRegistrationOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      const result = await AuthService.resendRegistrationOtp(email);
      return sendSuccess(res, result, 200, undefined, 'A fresh verification code has been dispatched to your email.');
    } catch (error) {
      next(error);
    }
  }

  public static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.register(req.body, req.ip, req.headers['user-agent']);
      return sendSuccess(
        res,
        {
          user: result.user,
          providerId: result.providerId,
        },
        201,
        undefined,
        'Account created successfully.'
      );
    } catch (error) {
      next(error);
    }
  }

  public static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.login({
        ...req.body,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      });

      const rememberMe = Boolean(req.body.rememberMe);
      const refreshMaxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000; // 30 days vs 7 days

      // Set secure HttpOnly cookies for Web authentication
      res.cookie('accessToken', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000, // 15 mins
        path: '/',
      });
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: refreshMaxAge,
        path: '/',
      });

      const isMobileClient = req.headers['x-client-type'] === 'mobile' || 
                             Boolean(req.body?.deviceInfo && /mobile|expo/i.test(req.body.deviceInfo));

      const responsePayload: any = {
        user: result.user,
        providerId: result.providerId,
      };

      if (isMobileClient) {
        responsePayload.accessToken = result.accessToken;
        responsePayload.refreshToken = result.refreshToken;
      }

      return sendSuccess(
        res,
        responsePayload,
        200,
        undefined,
        'Authentication successful.'
      );
    } catch (error) {
      next(error);
    }
  }

  public static async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.cookies?.refreshToken || req.body?.refreshToken;
      if (!token) {
        return res.status(401).json({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Refresh token not provided' },
        });
      }

      const result = await AuthService.refresh(token, req.ip, req.headers['user-agent']);
      const refreshCookieMaxAge = result.remainingMs || 7 * 24 * 60 * 60 * 1000;

      res.cookie('accessToken', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000,
        path: '/',
      });
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: refreshCookieMaxAge,
        path: '/',
      });

      return sendSuccess(
        res,
        {
          user: result.user,
        },
        200,
        undefined,
        'Token refreshed successfully.'
      );
    } catch (error) {
      next(error);
    }
  }

  public static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const sessionId = req.user?.sessionId;
      const userId = req.user?.id;
      await AuthService.logout(sessionId, userId);
      res.clearCookie('accessToken', { path: '/' });
      res.clearCookie('refreshToken', { path: '/' });
      return sendSuccess(res, { loggedOut: true }, 200, undefined, 'Logged out successfully.');
    } catch (error) {
      next(error);
    }
  }

  public static async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, { user: req.user });
    } catch (error) {
      next(error);
    }
  }

  public static async getSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const sessions = await AuthService.getSessions(req.user!.id);
      return sendSuccess(res, sessions);
    } catch (error) {
      next(error);
    }
  }

  public static async revokeSession(req: Request, res: Response, next: NextFunction) {
    try {
      await AuthService.revokeSession(req.user!.id, req.params.id);
      return sendSuccess(res, { revoked: true }, 200, undefined, 'Session revoked.');
    } catch (error) {
      next(error);
    }
  }

  public static async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.forgotPassword(req.body.email);
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.resetPassword(req.body.token, req.body.newPassword);
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.changePassword(
        req.user!.id,
        req.body.currentPassword,
        req.body.newPassword
      );
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }
}
