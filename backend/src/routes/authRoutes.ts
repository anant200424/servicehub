import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { validate } from '../middlewares/validate.js';
import { authenticate } from '../middlewares/auth.js';
import { authLimiter } from '../middlewares/rateLimiter.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  verifyOtpSchema,
  resendOtpSchema,
} from '../schemas/authSchema.js';

export const authRouter = Router();

// OTP-based registration flow (Zero-leakage)
authRouter.post('/register-send-otp', authLimiter, validate(registerSchema), AuthController.sendRegistrationOtp);
authRouter.post('/initiate-register', authLimiter, validate(registerSchema), AuthController.sendRegistrationOtp);
authRouter.post('/register-verify-otp', authLimiter, validate(verifyOtpSchema), AuthController.verifyRegistrationOtp);
authRouter.post('/verify-register', authLimiter, validate(verifyOtpSchema), AuthController.verifyRegistrationOtp);
authRouter.post('/resend-otp', authLimiter, validate(resendOtpSchema), AuthController.resendRegistrationOtp);

authRouter.post('/register', authLimiter, validate(registerSchema), AuthController.register);
authRouter.post('/login', authLimiter, validate(loginSchema), AuthController.login);
authRouter.post('/refresh', AuthController.refresh);
authRouter.post('/logout', authenticate, AuthController.logout);
authRouter.get('/me', authenticate, AuthController.getMe);
authRouter.get('/sessions', authenticate, AuthController.getSessions);
authRouter.delete('/sessions/:id', authenticate, AuthController.revokeSession);
authRouter.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), AuthController.forgotPassword);
authRouter.post('/reset-password', authLimiter, validate(resetPasswordSchema), AuthController.resetPassword);
authRouter.put('/change-password', authenticate, validate(changePasswordSchema), AuthController.changePassword);
