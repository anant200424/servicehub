import { Request, Response, NextFunction } from 'express';
import { UserModel } from '../models/User.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export class UserController {
  public static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await UserModel.findById(req.user!.id);
      if (!user) {
        return sendError(res, 'User not found.', 404, ERROR_CODES.NOT_FOUND);
      }
      return sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  }

  public static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const allowedFields = ['firstName', 'lastName', 'phone', 'avatarUrl', 'coverImageUrl', 'bio'];
      const updates: any = {};
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field];
        }
      }

      const user = await UserModel.findByIdAndUpdate(req.user!.id, updates, { new: true });
      return sendSuccess(res, user, 200, undefined, 'Profile updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  public static async getAvatar(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await UserModel.findById(req.params.id);
      if (!user || !user.avatarUrl) {
        // Return 1x1 transparent WebP/PNG fallback or 404
        return res.status(404).json({ success: false, message: 'Avatar not found' });
      }

      if (user.avatarUrl.startsWith('data:image/')) {
        const matches = user.avatarUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          const contentType = matches[1];
          const buffer = Buffer.from(matches[2], 'base64');
          res.setHeader('Content-Type', contentType);
          res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
          return res.end(buffer);
        }
      }

      // If it is an external URL, redirect directly
      return res.redirect(user.avatarUrl);
    } catch (error) {
      next(error);
    }
  }

  public static async getCover(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await UserModel.findById(req.params.id);
      if (!user || !user.coverImageUrl) {
        return res.status(404).json({ success: false, message: 'Cover image not found' });
      }

      if (user.coverImageUrl.startsWith('data:image/')) {
        const matches = user.coverImageUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          const contentType = matches[1];
          const buffer = Buffer.from(matches[2], 'base64');
          res.setHeader('Content-Type', contentType);
          res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
          return res.end(buffer);
        }
      }

      return res.redirect(user.coverImageUrl);
    } catch (error) {
      next(error);
    }
  }
}

