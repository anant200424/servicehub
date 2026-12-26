import { Request, Response, NextFunction } from 'express';
import { PaymentService } from '../services/paymentService.js';
import { sendSuccess } from '../utils/response.js';

export class PaymentController {
  public static async createOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const order = await PaymentService.createOrder(req.body.bookingId, req.user!.id);
      return sendSuccess(res, order, 200, undefined, 'Payment order initialized.');
    } catch (error) {
      next(error);
    }
  }

  public static async verifyPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await PaymentService.verifyPayment(
        req.body.bookingId,
        req.body.orderId,
        req.body.paymentId,
        req.body.signature,
        req.user!.id
      );

      return sendSuccess(res, result, 200, undefined, result.message);
    } catch (error) {
      next(error);
    }
  }

  public static async getTransactions(req: Request, res: Response, next: NextFunction) {
    try {
      const transactions = await PaymentService.getTransactions(req.user);
      return sendSuccess(res, transactions, 200, undefined, 'Transactions fetched successfully.');
    } catch (error) {
      next(error);
    }
  }

  public static async webhook(req: Request, res: Response, next: NextFunction) {
    try {
      const sigHeader = (req.headers['x-razorpay-signature'] ||
        req.headers['stripe-signature']) as string | undefined;
      const rawBody = (req as any).rawBody as string | undefined;

      const result = await PaymentService.handleWebhook(req.body, sigHeader, rawBody);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
