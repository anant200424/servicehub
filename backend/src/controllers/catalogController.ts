import { Request, Response, NextFunction } from 'express';
import { CatalogService } from '../services/catalogService.js';
import { sendSuccess } from '../utils/response.js';

export class CatalogController {
  public static async getCategories(_req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await CatalogService.getCategories();
      return sendSuccess(res, categories);
    } catch (error) {
      next(error);
    }
  }

  public static async createCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await CatalogService.createCategory(req.body);
      return sendSuccess(res, category, 201, undefined, 'Category created.');
    } catch (error) {
      next(error);
    }
  }

  public static async getServices(req: Request, res: Response, next: NextFunction) {
    try {
      const location = (req.query.location || req.query.city) as string;
      const result = await CatalogService.getServices({
        category: req.query.category as string,
        search: req.query.search as string,
        location,
        city: location,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 50,
        sortBy: req.query.sortBy as string,
      });

      return sendSuccess(res, result.services, 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  public static async getServiceById(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await CatalogService.getServiceById(req.params.id);
      return sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  public static async createService(req: Request, res: Response, next: NextFunction) {
    try {
      const service = await CatalogService.createService(req.body);
      return sendSuccess(res, service, 201, undefined, 'Service added to catalog.');
    } catch (error) {
      next(error);
    }
  }

  public static async updateService(req: Request, res: Response, next: NextFunction) {
    try {
      const service = await CatalogService.updateService(req.params.id, req.body);
      return sendSuccess(res, service, 200, undefined, 'Service updated.');
    } catch (error) {
      next(error);
    }
  }
}
