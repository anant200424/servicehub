import { Router } from 'express';
import { UserController } from '../controllers/userController.js';
import { AuthController } from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.js';
import { validate, validateObjectIdParam } from '../middlewares/validate.js';
import { assetLimiter } from '../middlewares/rateLimiter.js';
import { changePasswordSchema } from '../schemas/authSchema.js';

export const userRouter = Router();

// Public media asset endpoints with rate limiting & param validation
userRouter.get('/:id/avatar', assetLimiter, validateObjectIdParam('id'), UserController.getAvatar);
userRouter.get('/:id/cover', assetLimiter, validateObjectIdParam('id'), UserController.getCover);

userRouter.use(authenticate);
userRouter.get('/profile', UserController.getProfile);
userRouter.put('/profile', UserController.updateProfile);
userRouter.put('/change-password', validate(changePasswordSchema), AuthController.changePassword);

