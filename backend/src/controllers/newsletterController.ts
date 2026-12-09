import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { NewsletterSubscriberModel } from '../models/NewsletterSubscriber.js';
import { EmailService } from '../services/emailService.js';

const subscribeSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(60, 'Email address must not exceed 60 characters')
    .email('Please enter a valid email address (e.g. name@domain.com)'),
});

export class NewsletterController {
  public static async subscribe(req: Request, res: Response, next: NextFunction) {
    try {
      const parsed = subscribeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: parsed.error.issues[0]?.message || 'Invalid email address provided.',
          },
        });
      }

      const email = parsed.data.email.slice(0, 60);
      const ip = (req.headers['x-forwarded-for'] as string) || req.ip || req.socket.remoteAddress || '';

      // Upsert subscriber record
      await NewsletterSubscriberModel.findOneAndUpdate(
        { email },
        {
          $set: {
            email,
            source: 'CLUB_FOOTER',
            voucherCode: 'CLUB15',
            ip,
            updatedAt: new Date(),
          },
          $setOnInsert: {
            createdAt: new Date(),
          },
        },
        { upsert: true, new: true }
      );

      // Dispatch high-aesthetic Welcome Email asynchronously with error containment
      EmailService.sendNewsletterWelcomeEmail(email).catch((err) => {
        console.error('[NewsletterController] Error sending welcome email:', err);
      });

      return res.status(200).json({
        success: true,
        message: 'Welcome to The ServiceHub Club! We have emailed your exclusive 15% discount voucher to ' + email,
        voucherCode: 'CLUB15',
      });
    } catch (error) {
      next(error);
    }
  }
}
