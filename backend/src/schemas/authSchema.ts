import { z } from 'zod';
import { ROLES } from '../constants/roles.js';

export const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .min(5, 'Email must be at least 5 characters.')
    .max(100, 'Email cannot exceed 100 characters.')
    .email('Invalid email address format.')
    .toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(64, 'Password cannot exceed 64 characters.')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter.')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter.')
    .regex(/[0-9]/, 'Password must contain at least one number.')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character.'),
  firstName: z
    .string()
    .trim()
    .min(2, 'First name must be at least 2 characters.')
    .max(30, 'First name cannot exceed 30 characters.')
    .regex(/^[a-zA-Z]+$/, 'First name can only contain letters with no spaces.'),
  lastName: z
    .string()
    .trim()
    .min(1, 'Last name is required.')
    .max(30, 'Last name cannot exceed 30 characters.')
    .regex(/^[a-zA-Z]+(?: [a-zA-Z]+)*$/, 'Last name can only contain letters with single spaces between words.'),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number starting with 6-9.'),
  role: z.enum([ROLES.CUSTOMER, ROLES.PROVIDER]).default(ROLES.CUSTOMER),
  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the terms and privacy policy.' }),
  }),
  // Provider-specific registration fields
  businessName: z.string().trim().max(60, 'Business name cannot exceed 60 characters.').optional(),
  city: z.string().trim().max(50, 'City cannot exceed 50 characters.').optional(),
  experienceYears: z.number().int().min(1).max(50).optional(),
  bio: z.string().trim().max(500, 'Bio cannot exceed 500 characters.').optional(),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email('Invalid email format.').toLowerCase(),
  otp: z.string().trim().length(6, 'Verification code must be exactly 6 digits.').regex(/^\d{6}$/, 'OTP must be numeric.'),
});

export const resendOtpSchema = z.object({
  email: z.string().trim().email('Invalid email format.').toLowerCase(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address format.').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required.'),
  expectedRole: z.string().optional(),
  rememberMe: z.boolean().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address format.').toLowerCase().trim(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required.'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter.')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter.')
    .regex(/[0-9]/, 'Password must contain at least one number.'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter.')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter.')
    .regex(/[0-9]/, 'Password must contain at least one number.'),
});
