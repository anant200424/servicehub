import { Router } from 'express';
import { PaymentController } from '../controllers/paymentController.js';
import { authenticate } from '../middlewares/auth.js';
import { requirePermission } from '../middlewares/rbac.js';
import { validate } from '../middlewares/validate.js';
import { paymentLimiter, webhookLimiter } from '../middlewares/rateLimiter.js';
import { PERMISSIONS } from '../constants/roles.js';
import { createPaymentOrderSchema, verifyPaymentSchema } from '../schemas/paymentSchema.js';

export const paymentRouter = Router();

paymentRouter.post(
  '/create-order',
  authenticate,
  paymentLimiter,
  requirePermission(PERMISSIONS.PAYMENTS_CREATE),
  validate(createPaymentOrderSchema),
  PaymentController.createOrder
);

paymentRouter.post(
  '/verify',
  authenticate,
  paymentLimiter,
  requirePermission(PERMISSIONS.PAYMENTS_CREATE),
  validate(verifyPaymentSchema),
  PaymentController.verifyPayment
);

paymentRouter.get(
  '/transactions',
  authenticate,
  requirePermission(PERMISSIONS.PAYMENTS_READ),
  PaymentController.getTransactions
);

paymentRouter.post('/webhook', webhookLimiter, PaymentController.webhook);

