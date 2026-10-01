import { Router } from 'express';
import { NotificationController } from '../controllers/notificationController.js';
import { authenticate } from '../middlewares/auth.js';

export const notificationRouter = Router();

notificationRouter.use(authenticate);

notificationRouter.get('/', NotificationController.getNotifications);
notificationRouter.patch('/:id/read', NotificationController.markRead);
notificationRouter.patch('/read-all', NotificationController.markAllRead);
