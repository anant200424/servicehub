import { Router } from 'express';
import { authRouter } from './authRoutes.js';
import { userRouter } from './userRoutes.js';
import { addressRouter } from './addressRoutes.js';
import { catalogRouter } from './catalogRoutes.js';
import { providerRouter } from './providerRoutes.js';
import { bookingRouter } from './bookingRoutes.js';
import { paymentRouter } from './paymentRoutes.js';
import { reviewRouter } from './reviewRoutes.js';
import { notificationRouter } from './notificationRoutes.js';
import { adminRouter } from './adminRoutes.js';
import { auditLogRouter } from './auditLogRoutes.js';
import { chatRouter } from './chatRoutes.js';
import { knowledgeRouter } from './knowledgeRoutes.js';
import newsletterRouter from './newsletterRoutes.js';
import { supportRouter } from './supportRoutes.js';
import { refundRouter } from './refundRoutes.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', userRouter);
apiRouter.use('/addresses', addressRouter);
apiRouter.use('/', catalogRouter); // /categories, /services
apiRouter.use('/providers', providerRouter);
apiRouter.use('/bookings', bookingRouter);
apiRouter.use('/payments', paymentRouter);
apiRouter.use('/reviews', reviewRouter);
apiRouter.use('/notifications', notificationRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/audit-logs', auditLogRouter);
apiRouter.use('/chat', chatRouter);
apiRouter.use('/chatbot', knowledgeRouter);
apiRouter.use('/newsletter', newsletterRouter);
apiRouter.use('/support', supportRouter);
apiRouter.use('/refunds', refundRouter);


