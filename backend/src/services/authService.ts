import mongoose from 'mongoose';
import crypto from 'crypto';
import { UserModel, IUser } from '../models/User.js';
import { ProviderModel } from '../models/Provider.js';
import { SessionModel } from '../models/Session.js';
import { OtpVerificationModel } from '../models/OtpVerification.js';
import { EmailService } from './emailService.js';
import { SmsService } from './smsService.js';
import { hashPassword, comparePassword, generateRandomToken, hashToken } from '../utils/crypto.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/token.js';
import { AuditService } from './auditService.js';
import { ROLES, UserRole } from '../constants/roles.js';
import { PROVIDER_STATUS, USER_STATUS } from '../constants/status.js';
import { ERROR_CODES } from '../constants/errorCodes.js';

export interface RegisterDTO {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  role?: UserRole;
  businessName?: string;
  city?: string;
  experienceYears?: number;
  bio?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
  expectedRole?: string;
  rememberMe?: boolean;
  deviceInfo?: string;
  ipAddress?: string;
  userAgent?: string;
}

export class AuthService {
  public static async sendRegistrationOtp(data: RegisterDTO) {
    const email = data.email.toLowerCase().trim();
    const phone = data.phone.trim();

    const existingEmail = await UserModel.findOne({ email });
    if (existingEmail) {
      const err: any = new Error('An account with this email address already exists.');
      err.statusCode = 409;
      err.code = ERROR_CODES.CONFLICT;
      err.fields = { email: 'Email already registered' };
      throw err;
    }

    const existingPhone = await UserModel.findOne({ phone });
    if (existingPhone) {
      const err: any = new Error('An account with this phone number already exists.');
      err.statusCode = 409;
      err.code = ERROR_CODES.CONFLICT;
      err.fields = { phone: 'Phone number already registered' };
      throw err;
    }

    // Generate cryptographic 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await hashPassword(otp);
    const passwordHash = await hashPassword(data.password);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await OtpVerificationModel.findOneAndUpdate(
      { email },
      {
        email,
        otpHash,
        registrationData: {
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          phone,
          passwordHash,
          role: data.role || ROLES.CUSTOMER,
          businessName: data.businessName?.trim(),
          city: data.city?.trim(),
          experienceYears: data.experienceYears,
          bio: data.bio?.trim(),
        },
        attempts: 0,
        expiresAt,
      },
      { upsert: true, new: true }
    );

    // Send real verification email via EmailService
    const emailSent = await EmailService.sendVerificationOtp(email, otp, data.firstName);
    if (!emailSent) {
      console.warn(`[AuthService] Verification email dispatch failed for ${email}; OTP remains valid for 10 minutes.`);
    }

    // Send real/simulated SMS OTP to user's mobile number
    const smsSent = await SmsService.sendOtp(phone, otp);
    if (!smsSent) {
      console.warn(`[AuthService] SMS OTP dispatch failed for ${phone}; email OTP is still valid.`);
    }

    return {
      message: emailSent
        ? 'A 6-digit verification code has been dispatched to your email address and mobile phone.'
        : 'A 6-digit verification code has been generated. Email delivery is currently unavailable; please retry or use resend.',
      email,
      phone,
      emailSent,
      smsSent,
    };
  }

  public static async verifyRegistrationOtp(email: string, otp: string, ip?: string, userAgent?: string) {
    const normalizedEmail = email.toLowerCase().trim();
    const record = await OtpVerificationModel.findOne({ email: normalizedEmail });

    if (!record || record.expiresAt < new Date()) {
      const err: any = new Error('Verification code has expired. Please request a new code.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      err.fields = { otp: 'Verification code expired' };
      throw err;
    }

    if (record.attempts >= 5) {
      const err: any = new Error('Too many failed attempts. Please request a new verification code.');
      err.statusCode = 429;
      err.code = ERROR_CODES.RATE_LIMIT_EXCEEDED;
      throw err;
    }

    const isValid = await comparePassword(otp, record.otpHash);
    if (!isValid) {
      record.attempts += 1;
      await record.save();
      const remaining = 5 - record.attempts;
      const err: any = new Error(`Invalid verification code. ${remaining > 0 ? `${remaining} attempts remaining.` : 'Please request a new code.'}`);
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      err.fields = { otp: 'Incorrect verification code' };
      throw err;
    }

    // OTP is valid! Proceed with creating user
    const reg = record.registrationData;
    const role = (reg.role as UserRole) || ROLES.CUSTOMER;

    const user = await UserModel.create({
      email: normalizedEmail,
      phone: reg.phone,
      passwordHash: reg.passwordHash,
      firstName: reg.firstName,
      lastName: reg.lastName,
      role,
      status: USER_STATUS.ACTIVE,
      isEmailVerified: true,
    });

    let providerId: string | undefined;
    if (role === ROLES.PROVIDER) {
      const provider = await ProviderModel.create({
        userId: user._id,
        businessName: reg.businessName || `${reg.firstName}'s Services`,
        bio: reg.bio || 'Professional service provider dedicated to quality and reliability.',
        city: reg.city || 'Bengaluru',
        approvalStatus: PROVIDER_STATUS.APPROVED,
        rating: 5.0,
        reviewCount: 0,
        experienceYears: reg.experienceYears || 3,
        serviceAreaRadiusKm: 20,
      });
      providerId = provider._id.toString();
    }

    // Clean up OTP record
    await OtpVerificationModel.deleteOne({ _id: record._id });

    await AuditService.log({
      actorId: user._id.toString(),
      actorRole: user.role,
      action: 'USER_REGISTERED_WITH_OTP',
      resourceType: 'USER',
      resourceId: user._id.toString(),
      ipAddress: ip,
      userAgent,
      details: { email: user.email, role: user.role },
    });

    const tokenPayload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      providerId,
    };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    await SessionModel.create({
      userId: user._id,
      refreshTokenHash: hashToken(refreshToken),
      deviceInfo: userAgent || 'Unknown Browser',
      ipAddress: ip || '127.0.0.1',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
      providerId,
      accessToken,
      refreshToken,
    };
  }

  public static async resendRegistrationOtp(email: string) {
    const normalizedEmail = email.toLowerCase().trim();
    const record = await OtpVerificationModel.findOne({ email: normalizedEmail });

    if (!record) {
      const err: any = new Error('No pending registration found for this email address.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    record.otpHash = await hashPassword(otp);
    record.attempts = 0;
    record.expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await record.save();

    const emailSent = await EmailService.sendVerificationOtp(normalizedEmail, otp, record.registrationData.firstName);
    const smsSent = await SmsService.sendOtp(record.registrationData.phone, otp);

    return {
      message: emailSent
        ? 'A fresh verification code has been dispatched to your mobile and email address.'
        : 'A fresh verification code was generated, but email delivery failed. Please try again shortly.',
      emailSent,
      smsSent,
    };
  }

  public static async register(data: RegisterDTO, ip?: string, userAgent?: string) {
    const existingEmail = await UserModel.findOne({ email: data.email.toLowerCase() });
    if (existingEmail) {
      const err: any = new Error('An account with this email address already exists.');
      err.statusCode = 409;
      err.code = ERROR_CODES.CONFLICT;
      err.fields = { email: 'Email already registered' };
      throw err;
    }

    const existingPhone = await UserModel.findOne({ phone: data.phone });
    if (existingPhone) {
      const err: any = new Error('An account with this phone number already exists.');
      err.statusCode = 409;
      err.code = ERROR_CODES.CONFLICT;
      err.fields = { phone: 'Phone number already registered' };
      throw err;
    }

    const passwordHash = await hashPassword(data.password);
    const role = data.role || ROLES.CUSTOMER;

    const user = await UserModel.create({
      email: data.email.toLowerCase(),
      phone: data.phone,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role,
      status: USER_STATUS.ACTIVE,
      isEmailVerified: true, // For streamlined DX in dev/eval, default verified
    });

    let providerId: string | undefined;

    if (role === ROLES.PROVIDER) {
      const provider = await ProviderModel.create({
        userId: user._id,
        businessName: data.businessName || `${data.firstName}'s Services`,
        bio: 'Professional service provider dedicated to quality and reliability.',
        city: data.city || 'Bengaluru',
        approvalStatus: PROVIDER_STATUS.APPROVED, // Auto-approved in dev/demo
        rating: 5.0,
        reviewCount: 0,
        experienceYears: 3,
        serviceAreaRadiusKm: 20,
      });
      providerId = provider._id.toString();
    }

    await AuditService.log({
      actorId: user._id.toString(),
      actorRole: user.role,
      action: 'USER_REGISTERED',
      resourceType: 'USER',
      resourceId: user._id.toString(),
      ipAddress: ip,
      userAgent,
      details: { email: user.email, role: user.role },
    });

    return {
      user: user.toJSON(),
      providerId,
    };
  }

  public static async login(data: LoginDTO) {
    const user = await UserModel.findOne({ email: data.email.toLowerCase() }).select('+passwordHash');
    if (!user) {
      await AuditService.log({
        action: 'LOGIN_FAILED',
        resourceType: 'AUTH',
        result: 'FAILURE',
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        details: { email: data.email, reason: 'User not found' },
      });

      const err: any = new Error('Invalid email or password.');
      err.statusCode = 401;
      err.code = ERROR_CODES.UNAUTHORIZED;
      throw err;
    }

    if (user.status === USER_STATUS.SUSPENDED) {
      const err: any = new Error('Account suspended. Please contact platform support.');
      err.statusCode = 403;
      err.code = ERROR_CODES.FORBIDDEN;
      throw err;
    }

    const isMatch = await comparePassword(data.password, user.passwordHash);
    if (!isMatch) {
      await AuditService.log({
        actorId: user._id.toString(),
        actorRole: user.role,
        action: 'LOGIN_FAILED',
        resourceType: 'AUTH',
        result: 'FAILURE',
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        details: { email: data.email, reason: 'Invalid password' },
      });

      const err: any = new Error('Invalid email or password.');
      err.statusCode = 401;
      err.code = ERROR_CODES.UNAUTHORIZED;
      throw err;
    }

    // Role authorization check against portal/expectedRole
    if (data.expectedRole) {
      const expRole = data.expectedRole.toUpperCase();
      if ((expRole === 'ADMIN' || expRole === 'SUPER_ADMIN') && user.role !== ROLES.ADMIN && user.role !== ROLES.SUPER_ADMIN) {
        const err: any = new Error('Access denied: This account does not possess Administrator privileges. Please sign in through the Client portal.');
        err.statusCode = 403;
        err.code = ERROR_CODES.FORBIDDEN;
        throw err;
      }
      if (expRole === 'PROVIDER' && user.role !== ROLES.PROVIDER) {
        const err: any = new Error('Access denied: This account is not registered as a Specialist / Service Provider. Please sign in through the Client portal.');
        err.statusCode = 403;
        err.code = ERROR_CODES.FORBIDDEN;
        throw err;
      }
      if (expRole === 'CUSTOMER' && (user.role === ROLES.ADMIN || user.role === ROLES.SUPER_ADMIN || user.role === ROLES.PROVIDER)) {
        const targetTab = (user.role === ROLES.ADMIN || user.role === ROLES.SUPER_ADMIN) ? 'Admin' : 'Provider';
        const err: any = new Error(`This account is registered as a ${user.role}. Please select the "${targetTab}" portal to sign in.`);
        err.statusCode = 403;
        err.code = ERROR_CODES.FORBIDDEN;
        throw err;
      }
    }

    // Lookup provider record if role is PROVIDER
    let providerId: string | undefined;
    if (user.role === ROLES.PROVIDER) {
      const provider = await ProviderModel.findOne({ userId: user._id });
      if (provider) {
        providerId = provider._id.toString();
      }
    }

    // Create active session with extended 30-day validity if rememberMe is enabled
    const rememberMe = Boolean(data.rememberMe);
    const sessionDays = rememberMe ? 30 : 7; // 30 days if rememberMe, else standard 7 days
    const sessionExpiresAt = new Date(Date.now() + sessionDays * 24 * 60 * 60 * 1000);

    const rawRefreshToken = generateRandomToken(40);
    const refreshTokenHash = hashToken(rawRefreshToken);

    const session = await SessionModel.create({
      userId: user._id,
      refreshTokenHash,
      deviceInfo: data.deviceInfo || (rememberMe ? 'Web Browser (Remembered 30-Day Session)' : 'Web Browser'),
      ipAddress: data.ipAddress || '127.0.0.1',
      userAgent: data.userAgent || 'Unknown',
      isValid: true,
      expiresAt: sessionExpiresAt,
      lastActiveAt: new Date(),
    });

    const tokenPayload = {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
      sessionId: session._id.toString(),
      providerId,
    };

    const accessToken = generateAccessToken(tokenPayload);
    // Generate JWT refresh token with '30d' expiration if rememberMe, otherwise '7d'
    const refreshToken = generateRefreshToken(tokenPayload, rememberMe ? '30d' : '7d');

    await AuditService.log({
      actorId: user._id.toString(),
      actorRole: user.role,
      action: 'LOGIN_SUCCESS',
      resourceType: 'AUTH',
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
      details: { email: user.email, sessionId: session._id.toString() },
    });

    return {
      user: user.toJSON(),
      providerId,
      accessToken,
      refreshToken,
      sessionId: session._id.toString(),
    };
  }

  public static async refresh(token: string, ip?: string, userAgent?: string) {
    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch (err) {
      const error: any = new Error('Invalid or expired refresh token.');
      error.statusCode = 401;
      error.code = ERROR_CODES.TOKEN_EXPIRED;
      throw error;
    }

    const session = await SessionModel.findById(payload.sessionId);
    if (!session || !session.isValid || session.expiresAt < new Date()) {
      const error: any = new Error('Session has been revoked or expired.');
      error.statusCode = 401;
      error.code = ERROR_CODES.UNAUTHORIZED;
      throw error;
    }

    const user = await UserModel.findById(payload.sub);
    if (!user || user.status === USER_STATUS.SUSPENDED) {
      const error: any = new Error('User account not found or suspended.');
      error.statusCode = 401;
      error.code = ERROR_CODES.UNAUTHORIZED;
      throw error;
    }

    // Refresh token rotation
    const newRawToken = generateRandomToken(40);
    session.refreshTokenHash = hashToken(newRawToken);
    session.lastActiveAt = new Date();
    await session.save();

    const tokenPayload = {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
      sessionId: session._id.toString(),
      providerId: payload.providerId,
    };

    const remainingMs = session.expiresAt.getTime() - Date.now();
    const isLongSession = remainingMs > 8 * 24 * 60 * 60 * 1000; // Has extended rememberMe validity

    const newAccessToken = generateAccessToken(tokenPayload);
    const newRefreshToken = generateRefreshToken(tokenPayload, isLongSession ? '30d' : '7d');

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user: user.toJSON(),
      providerId: payload.providerId,
      remainingMs: Math.max(remainingMs, 7 * 24 * 60 * 60 * 1000),
    };
  }

  public static async logout(sessionId?: string, userId?: string) {
    if (sessionId) {
      await SessionModel.findByIdAndUpdate(sessionId, { isValid: false });
    }
    if (userId) {
      await AuditService.log({
        actorId: userId,
        action: 'LOGOUT',
        resourceType: 'AUTH',
      });
    }
  }

  public static async getSessions(userId: string) {
    return SessionModel.find({
      userId: new mongoose.Types.ObjectId(userId),
      isValid: true,
      expiresAt: { $gt: new Date() },
    }).sort({ lastActiveAt: -1 });
  }

  public static async revokeSession(userId: string, targetSessionId: string) {
    const session = await SessionModel.findOne({
      _id: new mongoose.Types.ObjectId(targetSessionId),
      userId: new mongoose.Types.ObjectId(userId),
    });

    if (!session) {
      const err: any = new Error('Session not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    session.isValid = false;
    await session.save();
  }

  public static async forgotPassword(email: string) {
    const user = await UserModel.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Return generic message to prevent account enumeration
      return { message: 'If this email is registered, password reset instructions have been sent.' };
    }

    const resetToken = generateRandomToken(32);
    user.passwordResetToken = hashToken(resetToken);
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    await AuditService.log({
      actorId: user._id.toString(),
      actorRole: user.role,
      action: 'PASSWORD_RESET_REQUESTED',
      resourceType: 'USER',
      resourceId: user._id.toString(),
      details: { email: user.email },
    });

    // Dispatch real email via SMTP (Ethereal test inbox in dev, real SMTP in prod)
    const resetEmailSent = await EmailService.sendPasswordResetEmail(user.email, resetToken, user.firstName);
    if (!resetEmailSent) {
      console.warn(`[AuthService] Password reset email dispatch failed for ${user.email}.`);
    }

    return {
      message: 'If this email is registered, password reset instructions have been sent.',
      // Expose in development for easy testing
      debugResetToken: process.env.NODE_ENV !== 'production' ? resetToken : undefined,
    };
  }

  public static async resetPassword(token: string, newPass: string) {
    const hashed = hashToken(token);
    const user = await UserModel.findOne({
      passwordResetToken: hashed,
      passwordResetExpires: { $gt: new Date() },
    }).select('+passwordResetToken +passwordResetExpires');

    if (!user) {
      const err: any = new Error('Password reset token is invalid or has expired.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    user.passwordHash = await hashPassword(newPass);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    // Revoke all existing sessions for security
    await SessionModel.updateMany(
      { userId: user._id },
      { isValid: false }
    );

    await AuditService.log({
      actorId: user._id.toString(),
      actorRole: user.role,
      action: 'PASSWORD_RESET_COMPLETED',
      resourceType: 'USER',
      resourceId: user._id.toString(),
    });

    return { message: 'Password has been successfully reset. Please sign in with your new password.' };
  }

  public static async changePassword(userId: string, currentPass: string, newPass: string) {
    const user = await UserModel.findById(userId).select('+passwordHash');
    if (!user) {
      const err: any = new Error('User not found.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }

    const isMatch = await comparePassword(currentPass, user.passwordHash);
    if (!isMatch) {
      const err: any = new Error('Current password does not match.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      err.fields = { currentPassword: 'Incorrect password' };
      throw err;
    }

    user.passwordHash = await hashPassword(newPass);
    await user.save();

    await AuditService.log({
      actorId: user._id.toString(),
      actorRole: user.role,
      action: 'PASSWORD_CHANGED',
      resourceType: 'USER',
      resourceId: user._id.toString(),
    });

    return { message: 'Password updated successfully.' };
  }
}
