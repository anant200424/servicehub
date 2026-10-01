import { Router } from 'express';
import { UserController } from '../controllers/userController.js';
import { AuthController } from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { changePasswordSchema } from '../schemas/authSchema.js';

export const userRouter = Router();

// Public media asset endpoints
userRouter.get('/:id/avatar', UserController.getAvatar);
userRouter.get('/:id/cover', UserController.getCover);

userRouter.use(authenticate);
userRouter.get('/profile', UserController.getProfile);
userRouter.put('/profile', UserController.updateProfile);
userRouter.put('/change-password', validate(changePasswordSchema), AuthController.changePassword);
