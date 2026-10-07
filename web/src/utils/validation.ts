import { z } from 'zod';

// First name must be a single word (letters only, absolutely no spaces)
export const firstNameRegex = /^[a-zA-Z]+$/;

// Last name allows multiple words with single space separation, letters only
export const lastNameRegex = /^[a-zA-Z]+(?: [a-zA-Z]+)*$/;

export const indianPhoneRegex = /^[6-9]\d{9}$/;

// Strict RFC 5322 compliant email regex: no spaces, exactly one @, valid characters, at least 2 char TLD
export const strictEmailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const validateEmailFormat = (email: string): boolean => {
  if (!email || typeof email !== 'string') return false;
  if (/\s/.test(email)) return false;
  if (email.includes('..')) return false;
  const parts = email.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain) return false;
  if (local.startsWith('.') || local.endsWith('.')) return false;
  if (domain.startsWith('.') || domain.endsWith('.') || domain.startsWith('-') || domain.endsWith('-')) return false;
  const localRegex = /^[a-zA-Z0-9_%+-]+(?:\.[a-zA-Z0-9_%+-]+)*$/;
  const domainRegex = /^[a-zA-Z0-9]+(?:[.-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$/;
  return localRegex.test(local) && domainRegex.test(domain);
};

export const validateFirstName = (name: string): boolean => {
  if (!name || typeof name !== 'string') return false;
  if (name !== name.trim() || name.includes(' ')) return false;
  return name.length >= 2 && name.length <= 30 && firstNameRegex.test(name);
};

export const validateLastName = (name: string): boolean => {
  if (!name || typeof name !== 'string') return false;
  if (name !== name.trim()) return false;
  if (/\s{2,}/.test(name) || name.includes('\t') || name.includes('\n')) return false;
  return name.length >= 1 && name.length <= 30 && lastNameRegex.test(name);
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
      .min(2, 'First name must be at least 2 characters.')
      .max(30, 'First name cannot exceed 30 characters.')
      .refine((val) => val === val.trim(), {
        message: 'First name cannot contain leading or trailing spaces.',
      })
      .refine((val) => !val.includes(' '), {
        message: 'First name can only contain letters with no spaces.',
      })
      .regex(firstNameRegex, 'First name can only contain letters with no spaces.')
      .transform((val) => val.trim()),
    lastName: z
      .string()
      .min(1, 'Last name is required.')
      .max(30, 'Last name cannot exceed 30 characters.')
      .refine((val) => val === val.trim(), {
        message: 'Last name cannot contain leading or trailing spaces.',
      })
      .refine((val) => !/\s{2,}/.test(val), {
        message: 'Last name cannot contain multiple consecutive spaces.',
      })
      .regex(lastNameRegex, 'Last name can only contain letters with single spaces between words.')
      .transform((val) => val.trim()),
    email: z
      .string()
      .min(5, 'Email must be at least 5 characters.')
      .max(100, 'Email cannot exceed 100 characters.')
      .refine((val) => !/\s/.test(val), {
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
      .transform((val) => val.toLowerCase().trim()),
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
      .min(2, 'First name must be at least 2 characters.')
      .max(30, 'First name cannot exceed 30 characters.')
      .refine((val) => val === val.trim(), {
        message: 'First name cannot contain leading or trailing spaces.',
      })
      .refine((val) => !val.includes(' '), {
        message: 'First name can only contain letters with no spaces.',
      })
      .regex(firstNameRegex, 'First name can only contain letters with no spaces.')
      .transform((val) => val.trim()),
    lastName: z
      .string()
      .min(1, 'Last name is required.')
      .max(30, 'Last name cannot exceed 30 characters.')
      .refine((val) => val === val.trim(), {
        message: 'Last name cannot contain leading or trailing spaces.',
      })
      .refine((val) => !/\s{2,}/.test(val), {
        message: 'Last name cannot contain multiple consecutive spaces.',
      })
      .regex(lastNameRegex, 'Last name can only contain letters with single spaces between words.')
      .transform((val) => val.trim()),
    email: z
      .string()
      .min(5, 'Email must be at least 5 characters.')
      .max(100, 'Email cannot exceed 100 characters.')
      .refine((val) => !/\s/.test(val), {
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
      .transform((val) => val.toLowerCase().trim()),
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

interface ZodLikeShape {
  shape?: Record<string, { safeParse?: (val: unknown) => { success: boolean; error?: { issues?: Array<{ message?: string }> } } }>;
  _def?: {
    schema?: {
      shape?: Record<string, { safeParse?: (val: unknown) => { success: boolean; error?: { issues?: Array<{ message?: string }> } } }>;
    };
  };
}

export function validateField(
  schema: unknown,
  field: string,
  value: unknown
): string | null {
  try {
    const s = schema as ZodLikeShape | null | undefined;
    const rawSchema = s?._def?.schema || s;
    const fieldValidator = rawSchema?.shape?.[field];
    if (!fieldValidator || typeof fieldValidator.safeParse !== 'function') return null;
    const result = fieldValidator.safeParse(value);
    if (!result.success && result.error) {
      const msg = result.error.issues?.[0]?.message || 'Invalid input.';
      return msg.endsWith('.') ? msg : `${msg}.`;
    }
    return null;
  } catch (err: unknown) {
    if (err instanceof Error) {
      return err.message;
    }
    return 'Invalid input.';
  }
}
