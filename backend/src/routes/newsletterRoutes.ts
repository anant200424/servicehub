import { Router } from 'express';
import { NewsletterController } from '../controllers/newsletterController.js';
import { newsletterLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.post('/subscribe', newsletterLimiter, NewsletterController.subscribe);

export default router;

