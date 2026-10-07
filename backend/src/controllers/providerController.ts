import { Request, Response, NextFunction } from 'express';
import { ProviderService } from '../services/providerService.js';
import { KycService } from '../services/kycService.js';
import { realtimeService } from '../services/realtimeService.js';
import { sendSuccess } from '../utils/response.js';
import { ROLES } from '../constants/roles.js';


export class ProviderController {
  public static async getProviders(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ProviderService.getProviders({
        serviceId: req.query.serviceId as string,
        city: req.query.city as string,
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 12,
      });

      return sendSuccess(res, result.providers, 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  public static async getNearbyProviders(req: Request, res: Response, next: NextFunction) {
    try {
      const lat = parseFloat(req.query.lat as string);
      const lng = parseFloat(req.query.lng as string);
      const serviceId = req.query.serviceId as string;
      const radiusKm = req.query.radiusKm ? parseFloat(req.query.radiusKm as string) : undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

      const result = await ProviderService.getNearbyProviders({ lat, lng, serviceId, radiusKm, limit });
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async getProviderById(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ProviderService.getProviderById(req.params.id);
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async getAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const date = (req.query.date as string) || new Date().toISOString().split('T')[0];
      const result = await ProviderService.getProviderAvailability(req.params.id, date);
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async updateAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const providerId = req.user?.providerId || req.params.id;
      const result = await ProviderService.updateAvailability(providerId, req.body.schedule);
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const providerId = req.user?.providerId || req.params.id;
      const result = await ProviderService.updateProfile(providerId, req.body);
      return sendSuccess(res, result, 200, undefined, 'Provider profile updated.');
    } catch (error) {
      next(error);
    }
  }

  public static async updateLocation(req: Request, res: Response, next: NextFunction) {
    try {
      const providerId = req.user?.providerId || req.params.id;
      const { longitude, latitude, lng, lat } = req.body;
      const resolvedLng = lng !== undefined ? lng : longitude;
      const resolvedLat = lat !== undefined ? lat : latitude;
      const result = await ProviderService.updateLocation(providerId, Number(resolvedLng), Number(resolvedLat));
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async setOnlineStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const providerId = req.user?.providerId || req.params.id;
      const { isOnline, coordinates } = req.body;
      const result = await ProviderService.setOnlineStatus(providerId, Boolean(isOnline), coordinates);
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async getKycOverview(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ success: false, error: { message: 'Authentication required.' } });
      }

      const isAdmin = user.role === ROLES.ADMIN || user.role === ROLES.SUPER_ADMIN;
      // Providers can only see their own KYC; Admins can specify target providerId
      let providerId = user.providerId;
      if (isAdmin && (req.query.providerId || req.params.id)) {
        providerId = (req.query.providerId || req.params.id) as string;
      }

      if (!providerId) {
        return res.status(403).json({
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Access denied: Only registered service providers or administrators can access KYC overview.',
          },
        });
      }

      const result = await ProviderService.getKycOverview(providerId);
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async uploadKycDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ success: false, error: { message: 'Authentication required.' } });
      }

      const isAdmin = user.role === ROLES.ADMIN || user.role === ROLES.SUPER_ADMIN;
      // Object-Level Authorization (IDOR Defense):
      // Only Admins can provide an external providerId in body. Regular users can ONLY upload to their own providerId!
      const providerId = isAdmin ? (req.body.providerId || user.providerId) : user.providerId;
      const userId = user.id;

      if (!userId || !providerId) {
        return res.status(403).json({
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Access denied: Only registered service providers or administrators can upload verification documents.',
          },
        });
      }

      const file = req.file;
      if (!file) {
        return res.status(400).json({ success: false, error: { message: 'Document file required.' } });
      }

      const result = await KycService.uploadDocument({
        providerId,
        userId,
        documentType: req.body.documentType,
        documentNumber: req.body.documentNumber,
        file,
        ip: req.ip,
        userAgent: req.headers['user-agent'],
      });
      return sendSuccess(res, result, 201);
    } catch (error) {
      next(error);
    }
  }


  public static async streamKycDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const docId = req.params.id;
      if (!req.user?.id || !req.user?.role) {
        return res.status(401).json({ success: false, error: { message: 'Authentication required.' } });
      }
      const requester = {
        id: req.user.id,
        role: req.user.role,
        providerId: req.user.providerId,
      };
      const { filePath, mimeType, originalFileName } = await KycService.getDocumentFilePath(docId, requester);
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Disposition', `inline; filename="${(originalFileName || 'document').replace(/[^a-zA-Z0-9.-]/g, '_')}"`);
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.sendFile(filePath);
    } catch (error) {
      next(error);
    }
  }

  public static async subscribeRealtimeStream(req: Request, res: Response, next: NextFunction) {
    try {
      const subscriberId = `sub_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const lat = req.query.lat ? parseFloat(req.query.lat as string) : undefined;
      const lng = req.query.lng ? parseFloat(req.query.lng as string) : undefined;
      const radiusKm = req.query.radiusKm ? parseFloat(req.query.radiusKm as string) : undefined;
      const bookingId = req.query.bookingId as string;

      const interests = {
        location: lat !== undefined && lng !== undefined ? [lng, lat] as [number, number] : undefined,
        radiusKm,
        bookingId,
      };

      realtimeService.addSubscriber(subscriberId, res, req.user?.id, req.user?.role, interests);
    } catch (error) {
      next(error);
    }
  }
}
