import { Router } from 'express';
import { CatalogController } from '../controllers/catalogController.js';
import { authenticate } from '../middlewares/auth.js';
import { requirePermission } from '../middlewares/rbac.js';
import { validate } from '../middlewares/validate.js';
import { PERMISSIONS } from '../constants/roles.js';
import {
  createCategorySchema,
  createServiceSchema,
  queryServicesSchema,
} from '../schemas/catalogSchema.js';

export const catalogRouter = Router();

// Categories
catalogRouter.get('/categories', CatalogController.getCategories);
catalogRouter.post(
  '/categories',
  authenticate,
  requirePermission(PERMISSIONS.CATEGORIES_MANAGE),
  validate(createCategorySchema),
  CatalogController.createCategory
);

// Services
catalogRouter.get('/services', validate(queryServicesSchema, 'query'), CatalogController.getServices);
catalogRouter.get('/services/:id', CatalogController.getServiceById);
catalogRouter.post(
  '/services',
  authenticate,
  requirePermission(PERMISSIONS.SERVICES_CREATE),
  validate(createServiceSchema),
  CatalogController.createService
);
catalogRouter.put(
  '/services/:id',
  authenticate,
  requirePermission(PERMISSIONS.SERVICES_UPDATE),
  CatalogController.updateService
);
