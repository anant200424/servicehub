import { z } from 'zod';

// First name must be a single word (letters only, absolutely no spaces)
export const firstNameRegex = /^[a-zA-Z]+$/;

// Last name allows multiple words with single space separation, letters only
export const lastNameRegex = /^[a-zA-Z]+(?: [a-zA-Z]+)*$/;

export const indianPhoneRegex = /^[6-9]\d{9}$/;

// Strict RFC 5322 compliant email regex: no spaces, exactly one @, valid characters, at least 2 char TLD
export const strictEmailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const validateEmailFormat = (email: string): boolean => {
  if (!email || email.includes(' ') || email.includes('..')) return false;
  const parts = email.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain || domain.indexOf('.') === -1) return false;
  return strictEmailRegex.test(email);
};

export const loginZodSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required.')
    .refine((val) => validateEmailFormat(val), {
      message: 'Please enter a valid email address (e.g. name@domain.com).',
    }),
  password: z
    .string()
    .min(1, 'Password is required.')
    .min(6, 'Password must be at least 6 characters.'),
});

export const customerRegisterZodSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, 'First name must be at least 2 characters.')
      .max(30, 'First name cannot exceed 30 characters.')
      .regex(firstNameRegex, 'First name can only contain letters with no spaces.'),
    lastName: z
      .string()
      .trim()
      .min(1, 'Last name is required.')
      .max(30, 'Last name cannot exceed 30 characters.')
      .regex(lastNameRegex, 'Last name can only contain letters with single spaces between words.'),
    email: z
      .string()
      .trim()
      .min(5, 'Email must be at least 5 characters.')
      .max(100, 'Email cannot exceed 100 characters.')
      .refine((val) => !val.includes(' '), {
        message: 'Email address cannot contain spaces.',
      })
      .refine((val) => !val.includes('..'), {
        message: 'Email address cannot contain consecutive dots.',
      })
      .refine((val) => val.split('@').length === 2, {
        message: 'Email address must contain exactly one @ symbol.',
      })
      .refine((val) => validateEmailFormat(val), {
        message: 'Please enter a valid email address (e.g. name@domain.com).',
      })
      .transform((val) => val.toLowerCase()),
    phone: z
      .string()
      .trim()
      .regex(indianPhoneRegex, 'Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(64, 'Password cannot exceed 64 characters.')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter (A-Z).')
      .regex(/[a-z]/, 'Must contain at least one lowercase letter (a-z).')
      .regex(/[0-9]/, 'Must contain at least one number (0-9).')
      .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character (!@#$%^&*).'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password.'),
    termsAccepted: z.boolean().refine((val) => val === true, {
      message: 'You must accept the Terms of Service and Privacy Policy.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const providerRegisterZodSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, 'First name must be at least 2 characters.')
      .max(30, 'First name cannot exceed 30 characters.')
      .regex(firstNameRegex, 'First name can only contain letters with no spaces.'),
    lastName: z
      .string()
      .trim()
      .min(1, 'Last name is required.')
      .max(30, 'Last name cannot exceed 30 characters.')
      .regex(lastNameRegex, 'Last name can only contain letters with single spaces between words.'),
    email: z
      .string()
      .trim()
      .min(5, 'Email must be at least 5 characters.')
      .max(100, 'Email cannot exceed 100 characters.')
      .refine((val) => !val.includes(' '), {
        message: 'Email address cannot contain spaces.',
      })
      .refine((val) => !val.includes('..'), {
        message: 'Email address cannot contain consecutive dots.',
      })
      .refine((val) => val.split('@').length === 2, {
        message: 'Email address must contain exactly one @ symbol.',
      })
      .refine((val) => validateEmailFormat(val), {
        message: 'Please enter a valid email address (e.g. name@domain.com).',
      })
      .transform((val) => val.toLowerCase()),
    phone: z
      .string()
      .trim()
      .regex(indianPhoneRegex, 'Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(64, 'Password cannot exceed 64 characters.')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter (A-Z).')
      .regex(/[a-z]/, 'Must contain at least one lowercase letter (a-z).')
      .regex(/[0-9]/, 'Must contain at least one number (0-9).')
      .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character (!@#$%^&*).'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password.'),
    businessName: z
      .string()
      .trim()
      .min(3, 'Business name must be at least 3 characters.')
      .max(60, 'Business name cannot exceed 60 characters.'),
    city: z
      .string()
      .trim()
      .min(2, 'City must be at least 2 characters.')
      .max(50, 'City cannot exceed 50 characters.'),
    termsAccepted: z.boolean().refine((val) => val === true, {
      message: 'You must accept the Terms of Service and Privacy Policy.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export type CustomerRegisterForm = z.infer<typeof customerRegisterZodSchema>;
export type ProviderRegisterForm = z.infer<typeof providerRegisterZodSchema>;
export type LoginForm = z.infer<typeof loginZodSchema>;

export function validateField(
  schema: any,
  field: string,
  value: any
): string | null {
  try {
    const rawSchema = (schema as any)._def?.schema || schema;
    const fieldSchema = rawSchema.shape?.[field] as z.ZodTypeAny | undefined;
    if (!fieldSchema) return null;
    fieldSchema.parse(value);
    return null;
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      const msg = err.issues?.[0]?.message || 'Invalid input.';
      return msg.endsWith('.') ? msg : `${msg}.`;
    }
    return 'Invalid input.';
  }
}
